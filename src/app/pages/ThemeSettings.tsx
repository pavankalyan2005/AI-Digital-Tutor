import { useState, useEffect } from "react"
import { motion } from "motion/react"
import { useTheme } from "next-themes"
import { Sun, Moon, Monitor, Palette, Type, Layout, Check, ChevronRight, Globe, Bell, Volume2, Sparkles, Loader2, RefreshCw } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card"
import { Badge } from "../components/ui/badge"
import { Button } from "../components/ui/button"
import { Switch } from "../components/ui/switch"
import { Slider } from "../components/ui/slider"
import { toast } from "sonner"
import { useSessionTracker } from "../hooks/useSessionTracker"
import { api } from "../utils/api"

const ACCENT_COLORS = [
  { name: "Indigo", value: "indigo", color: "bg-indigo-500" },
  { name: "Blue", value: "blue", color: "bg-blue-500" },
  { name: "Emerald", value: "emerald", color: "bg-emerald-500" },
  { name: "Rose", value: "rose", color: "bg-rose-500" },
  { name: "Amber", value: "amber", color: "bg-amber-500" },
  { name: "Violet", value: "violet", color: "bg-violet-500" },
]

const FONT_SIZES = [
  { label: "Small", value: 14 },
  { label: "Default", value: 16 },
  { label: "Large", value: 18 },
  { label: "Extra Large", value: 20 },
]

const LANGUAGES = [
  { label: "English", value: "en" },
  { label: "Spanish", value: "es" },
  { label: "French", value: "fr" },
  { label: "German", value: "de" },
  { label: "Japanese", value: "ja" },
  { label: "Chinese", value: "zh" },
  { label: "Portuguese", value: "pt" },
  { label: "Arabic", value: "ar" },
  { label: "Hindi", value: "hi" },
  { label: "Korean", value: "ko" },
]

const DEFAULT_SETTINGS = {
  accentColor: "indigo",
  fontSize: 16,
  sidebarPosition: "left" as const,
  compactMode: false,
  animationsEnabled: true,
  notificationsEnabled: true,
  soundEnabled: true,
  emailNotifications: true,
  pushNotifications: true,
  language: "en",
}

function getStoredSettings() {
  if (typeof window === "undefined") return DEFAULT_SETTINGS
  try {
    const stored = localStorage.getItem("theme-settings")
    return stored ? { ...DEFAULT_SETTINGS, ...JSON.parse(stored) } : DEFAULT_SETTINGS
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function ThemeSettings() {
  const { theme, setTheme } = useTheme()
  const { trackAction } = useSessionTracker()
  const [settings, setSettings] = useState(getStoredSettings)
  const [mounted, setMounted] = useState(false)
  const [apiUrl, setApiUrl] = useState(() => (typeof localStorage !== "undefined" ? localStorage.getItem("custom_api_url") || api.BASE_URL : api.BASE_URL))
  const [isDetecting, setIsDetecting] = useState(false)

  useEffect(() => {
    setMounted(true)
    const handleUrlUpdate = (e: any) => {
      if (e.detail) {
        setApiUrl(e.detail)
        const inputEl = document.getElementById("server_url_input") as HTMLInputElement
        if (inputEl) inputEl.value = e.detail
      }
    }
    window.addEventListener("api_base_url_updated", handleUrlUpdate)
    return () => window.removeEventListener("api_base_url_updated", handleUrlUpdate)
  }, [])

  useEffect(() => {
    if (!mounted) return
    const fontSize = settings.fontSize
    const fontSizeClass = fontSize === 14 ? "text-sm" : fontSize === 16 ? "text-base" : fontSize === 18 ? "text-lg" : "text-xl"
    document.documentElement.style.fontSize = `${fontSize}px`
    document.documentElement.className = document.documentElement.className
      .replace(/text-(sm|base|lg|xl)/g, "")
      .concat(` ${fontSizeClass}`)
  }, [settings.fontSize, mounted])

  const updateSettings = (updates: Partial<typeof settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates }
      localStorage.setItem("theme-settings", JSON.stringify(next))
      return next
    })
  }

  const handleSave = () => {
    localStorage.setItem("theme-settings", JSON.stringify(settings))
    trackAction("theme_settings_saved")
    toast.success("Settings saved successfully")
  }

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS)
    localStorage.setItem("theme-settings", JSON.stringify(DEFAULT_SETTINGS))
    setTheme("system")
    trackAction("theme_settings_reset")
    toast.success("Settings reset to defaults")
  }

  if (!mounted) return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-4xl mx-auto p-3 sm:p-6 space-y-5 sm:space-y-6"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Theme Settings</h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">Customize the appearance of your application</p>
        </div>
        <Badge variant="secondary" className="shrink-0">Customize</Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Theme Mode
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            {[
              { value: "light", label: "Light", icon: Sun, preview: "bg-white border-2" },
              { value: "dark", label: "Dark", icon: Moon, preview: "bg-gray-900 border-2 border-gray-700" },
              { value: "system", label: "System", icon: Monitor, preview: "bg-gradient-to-r from-white to-gray-900 border-2" },
            ].map((mode) => (
              <button
                key={mode.value}
                onClick={() => setTheme(mode.value)}
                className={`relative rounded-xl p-4 border-2 transition-all hover:scale-[1.02] ${
                  theme === mode.value
                    ? "border-primary shadow-lg"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className={`${mode.preview} rounded-lg h-20 mb-3 flex items-center justify-center`}>
                  <mode.icon className="h-8 w-8 text-muted-foreground" />
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-medium">{mode.label}</span>
                  {theme === mode.value && <Check className="h-4 w-4 text-primary" />}
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Palette className="h-5 w-5" />
            Accent Color
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-3">
            {ACCENT_COLORS.map((color) => (
              <button
                key={color.value}
                onClick={() => updateSettings({ accentColor: color.value })}
                className={`relative rounded-xl p-3 transition-all hover:scale-105 ${
                  settings.accentColor === color.value
                    ? "ring-2 ring-primary ring-offset-2"
                    : ""
                }`}
              >
                <div className={`${color.color} rounded-full h-10 w-10 mx-auto`} />
                <span className="text-xs mt-2 block text-center">{color.name}</span>
                {settings.accentColor === color.value && (
                  <Check className="absolute top-1 right-1 h-3 w-3 text-primary" />
                )}
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Type className="h-5 w-5" />
            Font Size
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Slider
            value={[FONT_SIZES.findIndex((s) => s.value === settings.fontSize)]}
            onValueChange={(value) => updateSettings({ fontSize: FONT_SIZES[value[0]].value })}
            max={3}
            step={1}
          />
          <div className="flex justify-between text-sm text-muted-foreground">
            {FONT_SIZES.map((size) => (
              <span key={size.value} className={settings.fontSize === size.value ? "text-primary font-medium" : ""}>
                {size.label}
              </span>
            ))}
          </div>
          <div className="p-4 border rounded-lg" style={{ fontSize: `${settings.fontSize}px` }}>
            <p>The quick brown fox jumps over the lazy dog. This is a preview of your selected font size.</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layout className="h-5 w-5" />
            Layout
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Sidebar Position</p>
              <p className="text-sm text-muted-foreground">Choose left or right sidebar placement</p>
            </div>
            <div className="flex gap-2">
              {(["left", "right"] as const).map((pos) => (
                <Button
                  key={pos}
                  variant={settings.sidebarPosition === pos ? "default" : "outline"}
                  onClick={() => updateSettings({ sidebarPosition: pos })}
                >
                  {pos === "left" ? "Left" : "Right"}
                </Button>
              ))}
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Compact Mode</p>
              <p className="text-sm text-muted-foreground">Reduce spacing and padding throughout the UI</p>
            </div>
            <Switch
              checked={settings.compactMode}
              onCheckedChange={(checked) => updateSettings({ compactMode: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Animations</p>
              <p className="text-sm text-muted-foreground">Enable or disable motion and transitions</p>
            </div>
            <Switch
              checked={settings.animationsEnabled}
              onCheckedChange={(checked) => updateSettings({ animationsEnabled: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Enable Notifications</p>
              <p className="text-sm text-muted-foreground">Receive notifications for important updates</p>
            </div>
            <Switch
              checked={settings.notificationsEnabled}
              onCheckedChange={(checked) => updateSettings({ notificationsEnabled: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Email Notifications</p>
              <p className="text-sm text-muted-foreground">Receive notifications via email</p>
            </div>
            <Switch
              checked={settings.emailNotifications}
              onCheckedChange={(checked) => updateSettings({ emailNotifications: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Push Notifications</p>
              <p className="text-sm text-muted-foreground">Receive push notifications in your browser</p>
            </div>
            <Switch
              checked={settings.pushNotifications}
              onCheckedChange={(checked) => updateSettings({ pushNotifications: checked })}
            />
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Sound</p>
              <p className="text-sm text-muted-foreground">Play a sound for incoming notifications</p>
            </div>
            <Switch
              checked={settings.soundEnabled}
              onCheckedChange={(checked) => updateSettings({ soundEnabled: checked })}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Language
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">Display Language</p>
              <p className="text-sm text-muted-foreground">Select your preferred language for the interface</p>
            </div>
            <select
              value={settings.language}
              onChange={(e) => updateSettings({ language: e.target.value })}
              className="border rounded-lg px-3 py-2 bg-background text-foreground"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.value} value={lang.value}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Backend & Mobile Cross-Device Connection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <p className="font-medium text-sm">Server Base URL (Laptop / Host IP)</p>
              <Badge variant="outline" className="text-[11px] font-mono bg-primary/5 text-primary">
                Active: {apiUrl}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Automatically discovers your laptop's backend server over local Wi-Fi or USB ADB reverse. No manual IP typing required.
            </p>
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="http://192.168.x.x:5000"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                id="server_url_input"
                className="flex-1 border rounded-lg px-3 py-2 text-sm bg-background font-mono"
              />
              <div className="flex gap-2">
                <Button
                  variant="default"
                  size="sm"
                  disabled={isDetecting}
                  className="gap-1.5 cursor-pointer bg-gradient-to-r from-primary to-accent text-white"
                  onClick={async () => {
                    setIsDetecting(true);
                    toast.info("Auto-detecting live backend across Wi-Fi & USB...");
                    try {
                      const detected = await api.autoDetectBaseUrl();
                      setApiUrl(detected);
                      toast.success(`Connected to server at ${detected}!`);
                    } catch (err: any) {
                      toast.error(`Auto-detect failed: ${err.message}`);
                    } finally {
                      setIsDetecting(false);
                    }
                  }}
                >
                  {isDetecting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                  Auto-Detect
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="cursor-pointer"
                  onClick={async () => {
                    if (apiUrl) {
                      api.setBaseUrl(apiUrl);
                    }
                    try {
                      const res = await api.get("/api/health");
                      toast.success(`Connected! (Backend time: ${new Date(res.time).toLocaleTimeString()})`);
                    } catch (err: any) {
                      toast.error(`Connection failed: ${err.message}`);
                    }
                  }}
                >
                  Test & Save
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end gap-3">
        <Button variant="outline" onClick={handleReset}>
          Reset to Defaults
        </Button>
        <Button onClick={handleSave} className="gap-2">
          Save Settings
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </motion.div>
  )
}
