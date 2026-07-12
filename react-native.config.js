// https://github.com/react-native-community/cli/blob/main/docs/dependencies.md
//
// react-native-pdf-thumbnail@1.3.1 declares an Android Gradle `namespace`
// ("com.pdfthumbnail" in android/build.gradle) that doesn't match its actual
// Kotlin package ("org.songsterq.pdfthumbnail", per its AndroidManifest.xml
// and PdfThumbnailPackage.kt) — a bug upstream, not in this app. Autolinking
// infers the package class from the Gradle namespace, so a fresh
// `expo prebuild` generates a PackageList.java import that doesn't compile.
// This override supplies the real import/instantiation so autolinking works
// without patching node_modules.
module.exports = {
  dependencies: {
    'react-native-pdf-thumbnail': {
      platforms: {
        android: {
          packageImportPath: 'import org.songsterq.pdfthumbnail.PdfThumbnailPackage;',
          packageInstance: 'new PdfThumbnailPackage()',
        },
      },
    },
  },
};
