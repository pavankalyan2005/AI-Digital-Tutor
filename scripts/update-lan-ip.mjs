import os from "os";
import fs from "fs";
import path from "path";
import { exec } from "child_process";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, "..");

function getLocalIpAddress() {
  const interfaces = os.networkInterfaces();
  const candidates = [];

  for (const name of Object.keys(interfaces)) {
    const isVirtual = /vmware|virtual|vbox|wsl|hyper-v|loopback|pseudo/i.test(name);
    for (const net of interfaces[name] || []) {
      if (net.family === "IPv4" && !net.internal) {
        if (!isVirtual) {
          // Prioritize Wi-Fi or Ethernet
          if (/wi-?fi|wireless|ethernet|lan/i.test(name)) {
            return net.address;
          }
          candidates.push(net.address);
        }
      }
    }
  }

  return candidates[0] || "127.0.0.1";
}

const activeIp = getLocalIpAddress();
console.log(`[Auto-IP] Active host LAN IP detected: ${activeIp}`);

// Update .env VITE_API_BASE_URL
const envPath = path.resolve(rootDir, ".env");
if (fs.existsSync(envPath)) {
  let envContent = fs.readFileSync(envPath, "utf8");
  const targetLine = `VITE_API_BASE_URL=http://${activeIp}:5000`;
  if (/^VITE_API_BASE_URL=.*$/m.test(envContent)) {
    envContent = envContent.replace(/^VITE_API_BASE_URL=.*$/m, targetLine);
  } else {
    envContent += `\n${targetLine}\n`;
  }
  fs.writeFileSync(envPath, envContent, "utf8");
  console.log(`[Auto-IP] Updated .env with: ${targetLine}`);
}

// Auto-run ADB reverse if Android SDK is present
const adbPath = path.resolve(process.env.LOCALAPPDATA || "", "Android/Sdk/platform-tools/adb.exe");
if (fs.existsSync(adbPath)) {
  exec(`"${adbPath}" reverse tcp:5000 tcp:5000`, (err, stdout) => {
    if (!err && stdout) {
      console.log(`[Auto-IP] ADB reverse port 5000 enabled for connected Android devices.`);
    }
  });
}
