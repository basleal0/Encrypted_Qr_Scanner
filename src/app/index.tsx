import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from "expo-camera";
import { useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { decryptPayload } from "../utils/crypto";

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [decryptedData, setDecryptedData] = useState<unknown>(null);
  const [rawPayload, setRawPayload] = useState("");
  const [scanError, setScanError] = useState(false);

  // Loading state while checking permissions
  if (!permission) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#6366F1" />
      </View>
    );
  }

  // Permission request screen
  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.centered]}>
        <View style={styles.permissionCard}>
          <View style={styles.iconContainer}>
            <Text style={{ fontSize: 32 }}>📷</Text>
          </View>
          <Text style={styles.permissionTitle}>Camera Access Required</Text>
          <Text style={styles.permissionText}>
            We need your permission to access the camera so you can scan
            encrypted QR codes securely.
          </Text>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={requestPermission}
            activeOpacity={0.8}
          >
            <Text style={styles.primaryButtonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const handleBarcodeScanned = ({ data }: BarcodeScanningResult) => {
    if (scanned) return;
    setScanned(true);
    setRawPayload(data);

    const result = decryptPayload(data);
    if (result) {
      setDecryptedData(result);
      setScanError(false);
    } else {
      setDecryptedData(null);
      setScanError(true);
    }
  };

  const handleResetScan = () => {
    setScanned(false);
    setDecryptedData(null);
    setRawPayload("");
    setScanError(false);
  };

  const renderDataView = () => {
    if (typeof decryptedData === "object" && decryptedData !== null) {
      return (
        <View style={styles.keyValueContainer}>
          {Object.entries(decryptedData as Record<string, unknown>).map(
            ([key, value]) => (
              <View key={key} style={styles.keyValueRow}>
                <Text style={styles.keyLabel}>{key}</Text>
                <Text style={styles.valueText}>{String(value)}</Text>
              </View>
            ),
          )}
        </View>
      );
    }
    return <Text style={styles.rawDecryptedText}>{String(decryptedData)}</Text>;
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />

      {/* App Bar */}
      <View style={styles.topBar}>
        <Text style={styles.brandTitle}>🔐 SECURE SCANNER</Text>
        <View style={styles.liveBadge}>
          <View style={styles.liveDot} />
          <Text style={styles.liveText}>AES-256 ACTIVE</Text>
        </View>
      </View>

      {!scanned ? (
        /* Camera Viewport */
        <View style={styles.cameraWrapper}>
          <CameraView
            style={StyleSheet.absoluteFill}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ["qr"] }}
            onBarcodeScanned={handleBarcodeScanned}
          />
          {/* Custom Overlay with Transparent Target Frame */}
          <View style={styles.overlay} pointerEvents="none">
            <View style={styles.viewfinder}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
            <Text style={styles.scanInstruction}>
              Align QR code within the frame
            </Text>
          </View>
        </View>
      ) : (
        /* Scanned Result Display */
        <ScrollView contentContainerStyle={styles.resultScrollContent}>
          <View style={styles.resultCard}>
            {/* Status Header Badge */}
            <View
              style={[
                styles.statusBadge,
                scanError ? styles.badgeError : styles.badgeSuccess,
              ]}
            >
              <Text style={styles.statusBadgeText}>
                {scanError
                  ? "❌ Decryption Failed"
                  : "✅ Decrypted Successfully"}
              </Text>
            </View>

            {scanError ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorTitle}>
                  Invalid Ciphertext or Key Mismatch
                </Text>
                <Text style={styles.errorSubtext}>
                  The system was unable to decrypt this QR code using your app’s
                  environment key. Ensure the secret key matches your web
                  generator.
                </Text>
              </View>
            ) : (
              <View style={styles.decryptedSection}>
                <Text style={styles.sectionHeader}>Document </Text>
                {renderDataView()}
              </View>
            )}
            {/* Scan Again Button */}
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleResetScan}
              activeOpacity={0.8}
            >
              <Text style={styles.primaryButtonText}>Scan Another Code</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B1220",
  },

  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },

  // =========================
  // TOP BAR
  // =========================

  topBar: {
    minHeight: 76,
    paddingHorizontal: 20,
    paddingVertical: 40,
    marginTop:15,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#0F172A",
    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },

  brandTitle: {
    color: "#F8FAFC",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 1,
  },

  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: "rgba(90, 184, 28, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(90, 184, 28, 0.25)",
  },

  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "#5AB81C",
  },

  liveText: {
    color: "#8EDB5C",
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 0.7,
  },

  // =========================
  // CAMERA
  // =========================

  cameraWrapper: {
    flex: 1,
    backgroundColor: "#000",
    overflow: "hidden",
  },

  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "transparent",
  },

  viewfinder: {
    width: 275,
    height: 275,
    position: "relative",
    top:200,
    backgroundColor: "transparent",
  },

  corner: {
    position: "absolute",
    width: 34,
    height: 34,
    borderColor: "#5AB81C",
  },

  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderTopLeftRadius: 10,
  },

  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderTopRightRadius: 10,
  },

  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderBottomLeftRadius: 10,
  },

  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderBottomRightRadius: 10,
  },

  scanInstruction: {
    marginTop: 200,
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 22,
    overflow: "hidden",

    color: "#FFFFFF",
    backgroundColor: "rgba(11, 18, 32, 0.82)",

    fontSize: 14,
    fontWeight: "600",
    letterSpacing: 0.1,
  },

  // =========================
  // RESULT SCREEN
  // =========================

  resultScrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 36,
  },

  resultCard: {
    width: "100%",
    backgroundColor: "#111C2E",
    borderRadius: 20,
    padding: 20,

    borderWidth: 1,
    borderColor: "#243247",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },

  // =========================
  // STATUS
  // =========================

  statusBadge: {
    width: "100%",
    minHeight: 46,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,

    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",

    marginBottom: 24,
  },

  badgeSuccess: {
    backgroundColor: "rgba(90, 184, 28, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(90, 184, 28, 0.25)",
  },

  badgeError: {
    backgroundColor: "rgba(239, 68, 68, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.25)",
  },

  statusBadgeText: {
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "700",
    textAlign: "center",
  },

  // =========================
  // DECRYPTED DATA
  // =========================

  decryptedSection: {
    width: "100%",
    marginBottom: 22,
  },

  sectionHeader: {
    color: "#CBD5E1",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },

  keyValueContainer: {
    width: "100%",
    backgroundColor: "#0B1220",
    borderRadius: 14,

    paddingHorizontal: 15,
    paddingVertical: 4,

    borderWidth: 1,
    borderColor: "#243247",
  },

  keyValueRow: {
    width: "100%",
    minHeight: 52,

    flexDirection: "row",
    alignItems: "center",

    paddingVertical: 10,

    borderBottomWidth: 1,
    borderBottomColor: "#1E293B",
  },

  keyLabel: {
    width: "36%",
    color: "#64748B",
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },

  valueText: {
    flex: 1,
    color: "#F8FAFC",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
    lineHeight: 19,
  },

  rawDecryptedText: {
    width: "100%",
    color: "#F8FAFC",
    fontFamily: "monospace",
    fontSize: 13,
    lineHeight: 20,

    backgroundColor: "#0B1220",
    padding: 14,
    borderRadius: 12,

    borderWidth: 1,
    borderColor: "#243247",
  },

  // =========================
  // ERROR
  // =========================

  errorBox: {
    width: "100%",
    backgroundColor: "rgba(239, 68, 68, 0.08)",
    borderRadius: 14,
    padding: 16,
    marginBottom: 22,

    borderWidth: 1,
    borderColor: "rgba(239, 68, 68, 0.20)",
  },

  errorTitle: {
    color: "#FCA5A5",
    fontSize: 14,
    fontWeight: "800",
    marginBottom: 7,
    lineHeight: 20,
  },

  errorSubtext: {
    color: "#CBD5E1",
    fontSize: 12,
    lineHeight: 19,
  },

  // =========================
  // BUTTON
  // =========================

  primaryButton: {
    width: "100%",
    minHeight: 50,

    backgroundColor: "#5AB81C",
    borderRadius: 12,

    alignItems: "center",
    justifyContent: "center",

    paddingHorizontal: 18,

    shadowColor: "#5AB81C",
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.20,
    shadowRadius: 8,
    elevation: 4,
  },

  primaryButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "800",
    letterSpacing: 0.2,
  },

  // =========================
  // CAMERA PERMISSION
  // =========================

  permissionCard: {
    width: "100%",
    maxWidth: 390,

    backgroundColor: "#111C2E",

    paddingHorizontal: 24,
    paddingVertical: 28,

    borderRadius: 20,

    alignItems: "center",

    borderWidth: 1,
    borderColor: "#243247",

    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 10,
    },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 8,
  },

  iconContainer: {
    width: 68,
    height: 68,
    borderRadius: 34,

    backgroundColor: "rgba(90, 184, 28, 0.10)",

    justifyContent: "center",
    alignItems: "center",

    marginBottom: 18,

    borderWidth: 1,
    borderColor: "rgba(90, 184, 28, 0.20)",
  },

  permissionTitle: {
    color: "#F8FAFC",
    fontSize: 19,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 9,
  },

  permissionText: {
    color: "#94A3B8",
    textAlign: "center",
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 24,
    paddingHorizontal: 4,
  },
});