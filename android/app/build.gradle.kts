plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "app.nurb.android"
    compileSdk = 36

    defaultConfig {
        applicationId = "app.nurb.android"
        minSdk = 28
        targetSdk = 36
        versionCode = 1
        versionName = "0.1.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    packaging { resources.excludes += "META-INF/versions/9/OSGI-INF/MANIFEST.MF" }
    lint { abortOnError = true }
    sourceSets["main"].assets.srcDir(layout.buildDirectory.dir("generated/demoAssets"))
}

val prepareDemoAssets by tasks.registering(Sync::class) {
    from("../../ios/nurb/Demo.bundle") { into("demo") }
    from("../../packages/ui/fonts") {
        include("InstrumentSans-Variable.ttf", "OFL.txt")
        into("fonts")
    }
    from("../../LICENSE") { into("licenses") }
    from("../NOTICE.md") { into("licenses") }
    into(layout.buildDirectory.dir("generated/demoAssets"))
}
tasks.named("preBuild").configure { dependsOn(prepareDemoAssets) }

dependencies {
    implementation("androidx.core:core-ktx:1.16.0")
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("org.bouncycastle:bcprov-jdk18on:1.83")
    implementation("com.google.android.gms:play-services-code-scanner:16.1.0")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
    androidTestImplementation("androidx.test:runner:1.6.2")
    androidTestImplementation("androidx.test:rules:1.6.1")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
}
