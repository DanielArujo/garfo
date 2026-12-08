package br.com.garfo

import android.content.Context
import android.graphics.Bitmap
import com.google.mediapipe.framework.image.BitmapImageBuilder
import com.google.mediapipe.framework.image.ByteBufferExtractor
import com.google.mediapipe.framework.image.MPImage
import com.google.mediapipe.tasks.core.BaseOptions
import com.google.mediapipe.tasks.vision.core.RunningMode
import com.google.mediapipe.tasks.vision.facelandmarker.FaceLandmarker
import com.google.mediapipe.tasks.vision.imagesegmenter.ImageSegmenter
import org.json.JSONObject
import java.nio.ByteOrder
import java.nio.FloatBuffer
import kotlin.math.abs
import kotlin.math.hypot

/**
 * Os "olhos" do app: acha os 8 pontos do rosto e a região do cabelo, tudo no aparelho.
 * Não classifica nada. Quem decide formato e corte é o código em assets/www/js.
 */
class DetectorDeRosto(private val contexto: Context) {

    private class P(val x: Float, val y: Float)

    private val marcos: FaceLandmarker by lazy {
        FaceLandmarker.createFromOptions(
            contexto,
            FaceLandmarker.FaceLandmarkerOptions.builder()
                .setBaseOptions(BaseOptions.builder().setModelAssetPath(MODELO_ROSTO).build())
                .setRunningMode(RunningMode.IMAGE)
                .setNumFaces(1)
                .build(),
        )
    }

    // Usa as máscaras de confiança, e não a de categorias: no Android há relato de
    // categorias trocadas nesse modelo (google-ai-edge/mediapipe, issue 6155).
    private val segmentador: ImageSegmenter by lazy {
        ImageSegmenter.createFromOptions(
            contexto,
            ImageSegmenter.ImageSegmenterOptions.builder()
                .setBaseOptions(BaseOptions.builder().setModelAssetPath(MODELO_CABELO).build())
                .setRunningMode(RunningMode.IMAGE)
                .setOutputCategoryMask(false)
                .setOutputConfidenceMasks(true)
                .build(),
        )
    }

    private var usouMarcos = false
    private var usouSegmentador = false

    private fun temModelo(caminho: String): Boolean =
        try {
            contexto.assets.open(caminho).close()
            true
        } catch (e: java.io.IOException) {
            false
        }

    fun analisar(original: Bitmap): JSONObject {
        if (!temModelo(MODELO_ROSTO)) return erro("sem-modelo")
        val foto = if (original.config == Bitmap.Config.ARGB_8888) original else original.copy(Bitmap.Config.ARGB_8888, false)
        val imagem: MPImage = BitmapImageBuilder(foto).build()

        usouMarcos = true
        val rostos = marcos.detect(imagem).faceLandmarks()
        if (rostos.isEmpty()) return erro("sem-rosto")
        val r = rostos[0]
        val larg = foto.width.toFloat()
        val alt = foto.height.toFloat()
        fun p(i: Int) = P(r[i].x() * larg, r[i].y() * alt)

        val queixo = p(152)
        val alto = p(10)
        val cabelo = mascaraDeCabelo(imagem)
        val linha = acharLinhaDoCabelo(alto, queixo, cabelo, foto)

        val pontos = JSONObject()
        fun por(nome: String, q: P) {
            pontos.put(nome, JSONObject().put("x", q.x.toDouble()).put("y", q.y.toDouble()))
        }
        // E = esquerda da foto, D = direita da foto.
        fun par(nome: String, a: Int, b: Int) {
            val u = p(a)
            val v = p(b)
            por(nome + "E", if (u.x <= v.x) u else v)
            por(nome + "D", if (u.x <= v.x) v else u)
        }
        por("topo", linha.ponto)
        por("queixo", queixo)
        par("testa", 54, 284)
        par("maca", 234, 454)
        par("max", 172, 397)

        val nariz = p(1)
        val ladoA = distancia(nariz, p(234))
        val ladoB = distancia(nariz, p(454))
        val virado = abs(ladoA - ladoB) / (ladoA + ladoB) > 0.16f

        val resposta = JSONObject()
            .put("ok", true)
            .put("pontos", pontos)
            .put("virado", virado)
            .put("testaCoberta", linha.coberta)
            .put("pele", corMediana(foto, listOf(p(50), p(280)), (ladoA + ladoB) * 0.04f))
        if (cabelo != null) corDoCabelo(foto, cabelo)?.let { resposta.put("cabelo", it) }
        return resposta
    }

    fun fechar() {
        if (usouMarcos) marcos.close()
        if (usouSegmentador) segmentador.close()
    }

    // ---------- cabelo ----------

    private class Mascara(val largura: Int, val altura: Int, val valores: FloatBuffer) {
        /** Confiança de ser cabelo em um ponto, com coordenadas de 0 a 1. */
        fun em(x: Float, y: Float): Float {
            if (x < 0f || y < 0f || x >= 1f || y >= 1f) return 0f
            return valores.get((y * altura).toInt() * largura + (x * largura).toInt())
        }
    }

    private fun mascaraDeCabelo(imagem: MPImage): Mascara? {
        if (!temModelo(MODELO_CABELO)) return null
        usouSegmentador = true
        val mascaras = segmentador.segment(imagem).confidenceMasks()
        if (!mascaras.isPresent || mascaras.get().size <= CLASSE_CABELO) return null
        val m = mascaras.get()[CLASSE_CABELO]
        val dados = ByteBufferExtractor.extract(m).order(ByteOrder.nativeOrder())
        dados.rewind()
        val valores = dados.asFloatBuffer()
        return if (valores.remaining() >= m.width * m.height) Mascara(m.width, m.height, valores) else null
    }

    private class Linha(val ponto: P, val coberta: Boolean)

    /**
     * O ponto mais alto dos marcos (10) fica no meio da testa, não no começo do cabelo.
     * Sobe a partir dele, na direção do rosto, até a máscara dizer que virou cabelo.
     */
    private fun acharLinhaDoCabelo(alto: P, queixo: P, cabelo: Mascara?, foto: Bitmap): Linha {
        val h = distancia(alto, queixo)
        val dx = (alto.x - queixo.x) / h
        val dy = (alto.y - queixo.y) / h
        fun subir(f: Float) = P(alto.x + dx * h * f, alto.y + dy * h * f)
        if (cabelo == null) return Linha(subir(SEM_LINHA), false)
        fun ehCabelo(q: P) = cabelo.em(q.x / foto.width, q.y / foto.height) > 0.5f
        if (ehCabelo(alto)) return Linha(subir(SEM_LINHA), true)
        var f = 0f
        while (f < 0.4f) {
            if (ehCabelo(subir(f)) && ehCabelo(subir(f + 0.01f)) && ehCabelo(subir(f + 0.02f))) return Linha(subir(f), false)
            f += 0.005f
        }
        return Linha(subir(SEM_LINHA), false)
    }

    private fun corDoCabelo(foto: Bitmap, m: Mascara): String? {
        val cores = ArrayList<Int>()
        val passo = maxOf(1, foto.width / 120)
        for (y in 0 until foto.height step passo) {
            for (x in 0 until foto.width step passo) {
                if (m.em(x.toFloat() / foto.width, y.toFloat() / foto.height) > 0.85f) cores.add(foto.getPixel(x, y))
            }
        }
        return if (cores.size < 40) null else mediana(cores)
    }

    // ---------- cores ----------

    private fun corMediana(foto: Bitmap, centros: List<P>, raio: Float): String {
        val cores = ArrayList<Int>()
        val r = maxOf(2, raio.toInt())
        for (c in centros) {
            for (y in (c.y.toInt() - r)..(c.y.toInt() + r)) {
                for (x in (c.x.toInt() - r)..(c.x.toInt() + r)) {
                    if (x in 0 until foto.width && y in 0 until foto.height) cores.add(foto.getPixel(x, y))
                }
            }
        }
        return mediana(cores)
    }

    private fun mediana(cores: List<Int>): String {
        fun canal(desloca: Int): Int {
            val v = cores.map { (it shr desloca) and 0xFF }.sorted()
            return if (v.isEmpty()) 128 else v[v.size / 2]
        }
        return String.format(java.util.Locale.ROOT, "#%02x%02x%02x", canal(16), canal(8), canal(0))
    }

    private fun distancia(a: P, b: P): Float = hypot(a.x - b.x, a.y - b.y)

    companion object {
        private const val MODELO_ROSTO = "modelos/face_landmarker.task"
        private const val MODELO_CABELO = "modelos/selfie_multiclass_256x256.tflite"
        private const val CLASSE_CABELO = 1

        // Quanto subir acima do ponto 10 quando não dá para ver a linha do cabelo.
        // Estimativa provisória; a pessoa confere na tela dos pontos.
        private const val SEM_LINHA = 0.10f

        fun erro(qual: String): JSONObject = JSONObject().put("ok", false).put("erro", qual)
    }
}
