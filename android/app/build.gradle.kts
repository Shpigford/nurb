plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "app.nurb.android"
    compileSdk = 36

    defaultConfig {
        applicationId = "app.nurb.android"
        minSdk = 28
        targetSdk = 36
        versionCode = 7
        versionName = "1.1.0"
        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
    }

    // The Play upload key lives outside the repo; bin/release reads its password from Keychain and passes both here.
    val uploadKey = System.getenv("NURB_ANDROID_KEYSTORE")
    signingConfigs {
        if (uploadKey != null) create("upload") {
            storeFile = file(uploadKey)
            storePassword = System.getenv("NURB_ANDROID_KEY_PASSWORD")
            keyAlias = "upload"
            keyPassword = System.getenv("NURB_ANDROID_KEY_PASSWORD")
        }
    }

    buildTypes {
        // `-Pfresh` installs a second, empty copy beside the paired one, to test the welcome and pairing screens, or a release build, without forgetting a computer.
        debug { if (project.hasProperty("fresh")) applicationIdSuffix = ".fresh" }
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            if (project.hasProperty("fresh")) applicationIdSuffix = ".fresh"
            if (uploadKey != null) signingConfig = signingConfigs.getByName("upload")
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions { jvmTarget = "17" }
    buildFeatures { compose = true }
    packaging { resources.excludes += "META-INF/versions/9/OSGI-INF/MANIFEST.MF" }
    lint { abortOnError = true }
    sourceSets["main"].assets.srcDir(layout.buildDirectory.dir("generated/demoAssets"))
}

val prepareDemoAssets by tasks.registering(Sync::class) {
    from("../../ios/nurb/Demo.bundle") { into("demo") }
    from("../../packages/ui/fonts") {
        include("InstrumentSans-Variable.ttf", "JetBrainsMono-Variable.ttf", "OFL.txt")
        into("fonts")
    }
    from("../../LICENSE") { into("licenses") }
    from("../NOTICE.md") { into("licenses") }
    into(layout.buildDirectory.dir("generated/demoAssets"))
}
tasks.named("preBuild").configure { dependsOn(prepareDemoAssets) }

dependencies {
    implementation("androidx.core:core-ktx:1.16.0")
    implementation(platform("androidx.compose:compose-bom:2025.04.01"))
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-tooling-preview")
    debugImplementation("androidx.compose.ui:ui-tooling")
    implementation("androidx.activity:activity-compose:1.10.1")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    androidTestImplementation(platform("androidx.compose:compose-bom:2025.04.01"))
    androidTestImplementation("androidx.compose.ui:ui-test-junit4")
    // Older Espresso calls InputManager.getInstance, which Android 15 and later removed.
    androidTestImplementation("androidx.test.espresso:espresso-core:3.7.0")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
    implementation("com.squareup.okhttp3:okhttp:4.12.0")
    implementation("org.bouncycastle:bcprov-jdk18on:1.83")
    implementation("com.google.android.gms:play-services-code-scanner:16.1.0")
    // The scanner brings version 1.0.0 of this along, which Google Play calls outdated.
    constraints { implementation("androidx.fragment:fragment:1.8.9") }
    // Alerts. Without its plugin: the four public numbers it needs are in res/values/firebase.xml.
    implementation("com.google.firebase:firebase-messaging:26.0.3")

    testImplementation("junit:junit:4.13.2")
    testImplementation("org.json:json:20240303")
    androidTestImplementation("androidx.test:runner:1.6.2")
    androidTestImplementation("androidx.test:rules:1.6.1")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
}
