import java.net.HttpURLConnection
import java.net.URI

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

val baixados = layout.buildDirectory.dir("baixados").get().asFile

android {
    namespace = "br.com.garfo"
    compileSdk = 36

    defaultConfig {
        applicationId = "br.com.garfo"
        minSdk = 26
        targetSdk = 36
        versionCode = (System.getenv("GITHUB_RUN_NUMBER") ?: "1").toInt()
        versionName = "0.1.0"
        ndk { abiFilters += listOf("arm64-v8a", "armeabi-v7a", "x86_64") }
    }

    buildTypes {
        release { isMinifyEnabled = false }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    androidResources { noCompress += listOf("task", "tflite") }

    sourceSets["main"].assets.srcDir(baixados)
}

kotlin {
    compilerOptions { jvmTarget.set(org.jetbrains.kotlin.gradle.dsl.JvmTarget.JVM_17) }
}

dependencies {
    implementation("androidx.core:core-ktx:1.16.0")
    implementation("androidx.activity:activity-ktx:1.10.1")
    implementation("androidx.webkit:webkit:1.14.0")
    implementation("com.google.mediapipe:tasks-vision:0.10.29")
}

/**
 * Baixa uma vez os modelos de visão e a fonte, que são grandes demais para o código.
 * Se um modelo faltar, o app ainda abre, mas os pontos do rosto ficam manuais.
 */
val baixarArquivos by tasks.registering {
    val pasta = baixados
    val itens = mapOf(
        "modelos/face_landmarker.task" to listOf(
            "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task",
        ),
        "modelos/selfie_multiclass_256x256.tflite" to listOf(
            "https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite",
            "https://huggingface.co/litert-community/MediaPipe-ImageSegmenter-Selfie-Multiclass/resolve/main/selfie_multiclass_256x256.tflite",
        ),
        "www/fonts/Baloo2.ttf" to listOf(
            "https://raw.githubusercontent.com/google/fonts/main/ofl/baloo2/Baloo2%5Bwght%5D.ttf",
        ),
    )
    onlyIf { itens.keys.any { !File(pasta, it).exists() } }
    doLast {
        for ((nome, enderecos) in itens) {
            val destino = File(pasta, nome)
            if (destino.exists()) continue
            destino.parentFile.mkdirs()
            val parcial = File(destino.path + ".parcial")
            val deuCerto = enderecos.any { endereco ->
                try {
                    val c = URI(endereco).toURL().openConnection() as HttpURLConnection
                    c.connectTimeout = 20_000
                    c.readTimeout = 60_000
                    c.inputStream.use { entrada -> parcial.outputStream().use { entrada.copyTo(it) } }
                    parcial.length() > 50_000 && parcial.renameTo(destino)
                } catch (e: java.io.IOException) {
                    logger.warn("Não baixou $endereco: ${e.message}")
                    false
                }
            }
            parcial.delete()
            if (!deuCerto) logger.warn("ATENÇÃO: $nome ficou de fora do app. Rode de novo com internet.")
        }
    }
}
tasks.named("preBuild") { dependsOn(baixarArquivos) }
