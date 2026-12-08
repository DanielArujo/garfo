package br.com.garfo

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.BitmapFactory
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.util.Base64
import android.util.Log
import android.view.ViewGroup
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebViewAssetLoader
import org.json.JSONObject
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

/**
 * Casca nativa do app. As telas ficam em assets/www; aqui ficam a câmera, a galeria,
 * o botão voltar, o compartilhar e a detecção de rosto no próprio aparelho.
 */
class MainActivity : ComponentActivity() {

    private lateinit var web: WebView
    private val fundo: ExecutorService = Executors.newSingleThreadExecutor()
    private val detector: DetectorDeRosto by lazy { DetectorDeRosto(applicationContext) }

    private var pedidoDeCamera: PermissionRequest? = null
    private var pedidoDeArquivo: ValueCallback<Array<Uri>>? = null

    private val pedirCamera = registerForActivityResult(ActivityResultContracts.RequestPermission()) { liberou ->
        val pedido = pedidoDeCamera
        pedidoDeCamera = null
        if (liberou) pedido?.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE)) else pedido?.deny()
    }

    private val escolherFoto = registerForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        pedidoDeArquivo?.onReceiveValue(if (uri != null) arrayOf(uri) else null)
        pedidoDeArquivo = null
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        val carregador = WebViewAssetLoader.Builder()
            .addPathHandler("/assets/", WebViewAssetLoader.AssetsPathHandler(this))
            .build()

        web = WebView(this)
        web.setBackgroundColor(Color.parseColor(LILAS))
        web.settings.javaScriptEnabled = true
        web.settings.domStorageEnabled = true
        web.settings.mediaPlaybackRequiresUserGesture = false
        web.settings.allowFileAccess = false
        web.addJavascriptInterface(Ponte(), "GarfoNativo")

        web.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                carregador.shouldInterceptRequest(request.url)

            // Só as telas do próprio app abrem aqui dentro.
            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean =
                request.url.host != HOST
        }

        web.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) {
                runOnUiThread {
                    val querCamera = request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE)
                    if (!querCamera || request.origin.host != HOST) {
                        request.deny()
                    } else if (temCamera()) {
                        request.grant(arrayOf(PermissionRequest.RESOURCE_VIDEO_CAPTURE))
                    } else {
                        pedidoDeCamera = request
                        pedirCamera.launch(Manifest.permission.CAMERA)
                    }
                }
            }

            override fun onShowFileChooser(
                webView: WebView,
                filePathCallback: ValueCallback<Array<Uri>>,
                fileChooserParams: FileChooserParams,
            ): Boolean {
                pedidoDeArquivo?.onReceiveValue(null)
                pedidoDeArquivo = filePathCallback
                escolherFoto.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                return true
            }
        }

        val raiz = FrameLayout(this)
        raiz.setBackgroundColor(Color.parseColor(LILAS))
        raiz.addView(web, ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT))
        ViewCompat.setOnApplyWindowInsetsListener(raiz) { v, insets ->
            val b = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            v.setPadding(b.left, b.top, b.right, b.bottom)
            WindowInsetsCompat.CONSUMED
        }
        setContentView(raiz)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                web.evaluateJavascript("window.__garfoVoltar ? window.__garfoVoltar() : false") { voltou ->
                    if (voltou != "true") finish()
                }
            }
        })

        web.loadUrl("https://$HOST/assets/www/index.html")
    }

    override fun onDestroy() {
        fundo.execute { detector.fechar() }
        fundo.shutdown()
        web.destroy()
        super.onDestroy()
    }

    private fun temCamera(): Boolean =
        ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED

    /** O que as telas podem pedir para o Android. */
    inner class Ponte {
        @JavascriptInterface
        fun analisar(id: String, dataUrl: String) {
            fundo.execute {
                val resposta = try {
                    val bytes = Base64.decode(dataUrl.substringAfter(','), Base64.DEFAULT)
                    val foto = BitmapFactory.decodeByteArray(bytes, 0, bytes.size)
                    if (foto == null) DetectorDeRosto.erro("foto-invalida") else detector.analisar(foto)
                } catch (e: Throwable) {
                    Log.e("Garfo", "Falha ao analisar a foto", e)
                    DetectorDeRosto.erro("falha")
                }
                val js = "window.__garfoRetorno(${JSONObject.quote(id)}, ${JSONObject.quote(resposta.toString())})"
                runOnUiThread { if (!isDestroyed) web.evaluateJavascript(js, null) }
            }
        }

        @JavascriptInterface
        fun compartilhar(titulo: String, texto: String) {
            val envio = Intent(Intent.ACTION_SEND)
                .setType("text/plain")
                .putExtra(Intent.EXTRA_SUBJECT, titulo)
                .putExtra(Intent.EXTRA_TEXT, texto)
            runOnUiThread { startActivity(Intent.createChooser(envio, titulo)) }
        }
    }

    private companion object {
        const val HOST = "appassets.androidplatform.net"
        const val LILAS = "#D9CCFF"
    }
}
