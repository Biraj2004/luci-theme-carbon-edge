#!/usr/bin/env python3
"""
Generate htdocs/luci-static/carbon-edge/brands.js — brand icons + device
recognition data for the dashboard's "Connected Devices" list.

Sources (downloaded into a cache dir, nothing is executed from them):
  * Simple Icons  (CC0 1.0)  https://simpleicons.org  — brand glyph paths
  * IEEE MA-L OUI registry   https://standards-oui.ieee.org/oui/oui.csv

Usage:  python3 -I scripts/gen-brands.py [cache-dir]
"""
import base64
import csv
import json
import os
import re
import sys
import urllib.request

SI_VERSION = "16.37.0"
SI_BASE = f"https://cdn.jsdelivr.net/npm/simple-icons@{SI_VERSION}"
OUI_URL = "https://standards-oui.ieee.org/oui/oui.csv"

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "htdocs", "luci-static", "carbon-edge", "brands.js")
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, ".cache", "brands")

# key: (display name, avatar style, OUI organisation regex or None)
#   avatar style: ("icon", simple-icons slug, bg, fg)
#                 ("mono", letter, bg, fg)
#                 ("glyph", carbon icon name, bg)
# bg/fg may be CSS values; "INV" = inverted neutral (dark on light theme,
# light on dark theme) for brands whose colour is black or white.
BRANDS = {
    "apple":       ("Apple",        ("icon", "apple", "INV"),                 r"^Apple, Inc"),
    "xiaomi":      ("Xiaomi",       ("icon", "xiaomi", "#FF6900"),           r"Xiaomi"),
    "huawei":      ("Huawei",       ("icon", "huawei", "#FF0000"),           r"Huawei|HUAWEI"),
    "honor":       ("Honor",        ("icon", "honor", "INV"),                r"Honor Device"),
    "samsung":     ("Samsung",      ("icon", "samsung", "#1428A0"),          r"^Samsung Electronics"),
    "oppo":        ("OPPO",         ("icon", "oppo", "#1BA784"),             r"Oppo|OPPO"),
    "vivo":        ("vivo",         ("icon", "vivo", "#415FFF"),             r"vivo Mobile"),
    "iqoo":        ("iQOO",         ("mono", "iQ", "#FFD100", "#111111"),    None),
    "oneplus":     ("OnePlus",      ("icon", "oneplus", "#F5010C"),          r"OnePlus"),
    "realme":      ("realme",       ("mono", "r", "#FFC915", "#1d1d1f"),     r"Realme"),
    "infinix":     ("Infinix",      ("mono", "Ix", "#00D65B", "#111111"),    r"Infinix"),
    "tecno":       ("TECNO",        ("mono", "T", "#0066FF"),                r"TECNO MOBILE"),
    "itel":        ("itel",         ("mono", "it", "#E60012"),               r"ITEL MOBILE"),
    "lava":        ("Lava",         ("mono", "L", "#E31E24"),                r"LAVA INTERNATIONAL"),
    "meizu":       ("Meizu",        ("icon", "meizu", "#FF4132"),            None),
    "google":      ("Google",       ("icon", "google", "#4285F4"),           r"^Google"),
    "android":     ("Android",      ("icon", "android", "#3DDC84"),          None),
    "amazon":      ("Amazon",       ("glyph", "speaker", "#FF9900"),         r"^Amazon"),
    "nintendo":    ("Nintendo",     ("glyph", "gamepad", "#E60012"),         r"Nintendo"),
    "playstation": ("PlayStation",  ("icon", "playstation", "#0070D1"),      r"Sony Interactive"),
    "sony":        ("Sony",         ("icon", "sony", "INV"),                 r"^Sony\b|SONY Visual Products|Sony Corporation|Sony Home Entertainment|Sony Video"),
    "microsoft":   ("Microsoft",    ("glyph", "pc", "#737373"),              r"^Microsoft"),
    "windows":     ("Windows",      ("glyph", "pc", "#0078D4"),              None),
    "lenovo":      ("Lenovo",       ("icon", "lenovo", "#E2231A"),           r"Lenovo"),
    "dell":        ("Dell",         ("icon", "dell", "#007DB8"),             r"^Dell"),
    "hp":          ("HP",           ("icon", "hp", "#0096D6"),               r"^HP |^Hewlett Packard|^HP Inc"),
    "asus":        ("ASUS",         ("icon", "asus", "INV"),                 r"ASUSTek"),
    "tplink":      ("TP-Link",      ("icon", "tplink", "#4ACBD6"),           r"TP-LINK|TP-Link"),
    "raspberrypi": ("Raspberry Pi", ("icon", "raspberrypi", "#A22846"),      r"Raspberry Pi"),
    "synology":    ("Synology",     ("icon", "synology", "#3A3A3C"),         r"Synology"),
    "espressif":   ("Espressif",    ("icon", "espressif", "#E7352C"),        r"Espressif"),
    "lg":          ("LG",           ("icon", "lg", "#A50034"),               r"^LG Electronics"),
    "roku":        ("Roku",         ("icon", "roku", "#662D91"),             r"^Roku"),
    "dji":         ("DJI",          ("icon", "dji", "INV"),                  r"\bDJI\b|SZ DJI"),
    "ubiquiti":    ("Ubiquiti",     ("icon", "ubiquiti", "#0559C9"),         r"Ubiquiti"),
    "philipshue":  ("Philips Hue",  ("icon", "philipshue", "#0065D3"),       r"Signify|Philips Lighting"),
    "zte":         ("ZTE",          ("mono", "Z", "#0081CC"),                r"^zte|ZTE Corporation"),
    "tcl":         ("TCL",          ("mono", "T", "#E4002B"),                r"\bTCL\b"),
    "hisense":     ("Hisense",      ("mono", "H", "#00A99D"),                r"Hisense"),
    "midea":       ("Midea",        ("mono", "M", "#03B0EF"),                r"Midea (Group|Air|Electric)"),
    "haier":       ("Haier",        ("mono", "H", "#005AAB"),                r"Haier"),
    # India-focused & extended global coverage (Carbon Edge)
    "jio":         ("Jio",          ("icon", "jio", "#0A2885"),              r"Reliance Jio|Jio Platforms|\bJIO\b"),
    "airtel":      ("Airtel",       ("icon", "airtel", "#E40000"),           r"Bharti Airtel|Airtel"),
    "motorola":    ("Motorola",     ("icon", "motorola", "#5C92FA"),         r"Motorola Mobility|Motorola Solutions|^Motorola"),
    "nothing":     ("Nothing",      ("mono", "N", "INV"),                    r"Nothing Technology"),
    "nokia":       ("Nokia",        ("icon", "nokia", "#005AFF"),            r"HMD Global|^Nokia"),
    "boat":        ("boAt",         ("icon", "boat", "#FF0000"),             r"Imagine Marketing"),
    "noise":       ("Noise",        ("mono", "N", "#111111", "#ffffff"),     None),
    "zebronics":   ("Zebronics",    ("mono", "Z", "#E60012"),                r"Zebronics"),
    "jbl":         ("JBL",          ("icon", "jbl", "#FF3300"),              r"^JBL "),
    "bose":        ("Bose",         ("icon", "bose", "INV"),                 r"^Bose Corporation"),
    "acer":        ("Acer",         ("icon", "acer", "#83B81A"),             r"^Acer Inc|^Acer "),
    "msi":         ("MSI",          ("icon", "msi", "#FF0000"),              r"Micro-Star|MICRO-STAR"),
    "glinet":      ("GL.iNet",      ("mono", "G", "#0073E6"),                r"GL Technologies"),
    "netgear":     ("NETGEAR",      ("icon", "netgear", "INV"),              r"^NETGEAR"),
    "linksys":     ("Linksys",      ("icon", "linksys", "#0085CA"),          r"Linksys"),
    "dlink":       ("D-Link",       ("mono", "D", "#0077C8"),                r"D-Link"),
    "tenda":       ("Tenda",        ("mono", "T", "#FF6600"),                r"\bTenda\b|Shenzhen Tenda"),
    "mercusys":    ("Mercusys",     ("mono", "M", "#E60012"),                r"MERCUSYS"),
    "cudy":        ("Cudy",         ("mono", "C", "#0066CC"),                r"Cudy Technology"),
    "netis":       ("Netis",        ("mono", "N", "#0066B3"),                r"Netis Technology"),
    "syrotech":    ("Syrotech",     ("mono", "S", "#0055A5"),                r"Syrotech"),
    "digisol":     ("Digisol",      ("mono", "D", "#E31E24"),                r"Digisol"),
    "genexis":     ("Genexis",      ("mono", "G", "#0080C9"),                r"Genexis"),
    "mikrotik":    ("MikroTik",     ("icon", "mikrotik", "#293239"),         r"Routerboard\.com|MikroTik"),
    "cpplus":      ("CP Plus",      ("glyph", "camera", "#E31E24"),          r"Aditya Infotech|CP PLUS"),
    "hikvision":   ("Hikvision",    ("glyph", "camera", "#D71920"),          r"Hangzhou Hikvision|Hikvision"),
    "dahua":       ("Dahua",        ("glyph", "camera", "#E60012"),          r"Zhejiang Dahua|Dahua"),
    "ezviz":       ("EZVIZ",        ("glyph", "camera", "#0073E6"),          r"Ezviz"),
    "imou":        ("Imou",         ("icon", "imou", "#F37021"),             None),
    "uniview":     ("Uniview",      ("glyph", "camera", "#005BAC"),          r"Uniview"),
    "epson":       ("Epson",        ("icon", "epson", "#003399"),            r"Seiko Epson|EPSON"),
    "canon":       ("Canon",        ("glyph", "printer", "#BC0024"),         r"^CANON INC|^Canon "),
    "brother":     ("Brother",      ("glyph", "printer", "#0D2EA0"),         r"Brother Industries"),
    "panasonic":   ("Panasonic",    ("icon", "panasonic", "#0041C0"),        r"Panasonic"),
    "sonos":       ("Sonos",        ("icon", "sonos", "INV"),                r"^Sonos"),
    "qnap":        ("QNAP",         ("icon", "qnap", "#0066B3"),             r"QNAP Systems"),
    "shelly":      ("Shelly",       ("icon", "shelly", "#0095D9"),           r"Allterco|Shelly"),
    "bosch":       ("Bosch",        ("icon", "bosch", "#EA0016"),            r"Robert Bosch|^Bosch "),
    "tuya":        ("Tuya",         ("glyph", "iot", "#FF4800"),             r"Tuya Smart|Hangzhou Tuya"),
    # Desktop, motherboard, homelab, OS & server brands (Carbon Edge r31)
    "gigabyte":    ("Gigabyte",     ("glyph", "pc", "#FF6600"),              r"GIGA-BYTE|Gigabyte"),
    "asrock":      ("ASRock",       ("glyph", "pc", "#0073E6"),              r"ASRock"),
    "biostar":     ("BIOSTAR",      ("glyph", "pc", "#E60012"),              r"Biostar|BIOSTAR"),
    "amd":         ("AMD",          ("icon", "amd", "INV"),                  r"Advanced Micro Devices"),
    "nvidia":      ("NVIDIA",       ("icon", "nvidia", "#76B900"),           r"^NVIDIA"),
    "corsair":     ("Corsair",      ("icon", "corsair", "INV"),              r"Corsair Memory|CORSAIR"),
    "beelink":     ("Beelink",      ("glyph", "pc", "#0080C9"),              None),
    "minisforum":  ("Minisforum",   ("glyph", "pc", "#FF6B00"),              None),
    "proxmox":     ("Proxmox",      ("icon", "proxmox", "#E57000"),          None),
    "truenas":     ("TrueNAS",      ("icon", "truenas", "#0095D5"),          None),
    "unraid":      ("Unraid",       ("icon", "unraid", "#F15A2C"),           None),
    "openwrt":     ("OpenWrt",      ("icon", "openwrt", "#00B5E2"),          None),
    "ubuntu":      ("Ubuntu",       ("icon", "ubuntu", "#E95420"),           None),
    "debian":      ("Debian",       ("icon", "debian", "#A81D33"),           None),
    "fedora":      ("Fedora",       ("icon", "fedora", "#51A2DA"),           None),
    "linux":       ("Linux",        ("icon", "linux", "INV"),                None),
    "homeassistant":("Home Assistant",("icon", "homeassistant", "#18BCF2"),  None),
    "plex":        ("Plex",         ("icon", "plex", "#EBAF00", "#111111"),  None),
    # India & enterprise printers (Carbon Edge r31)
    "pantum":      ("Pantum",       ("glyph", "printer", "#E60012"),         r"Pantum|Zhuhai Pantum"),
    "kyocera":     ("Kyocera",      ("icon", "kyocera", "#DF0024"),          r"KYOCERA"),
    "ricoh":       ("Ricoh",        ("glyph", "printer", "#CF142B"),         r"^RICOH|Ricoh Company"),
    "xerox":       ("Xerox",        ("glyph", "printer", "#D92231"),         r"^XEROX|Xerox Corp"),
    "konicaminolta":("Konica Minolta",("glyph", "printer", "#0062B1"),       r"Konica Minolta"),
    "lexmark":     ("Lexmark",      ("glyph", "printer", "#00A651"),         r"Lexmark"),
    "zebra":       ("Zebra",        ("glyph", "printer", "INV"),             r"Zebra Technologies"),
    "tvse":        ("TVS-E",        ("glyph", "printer", "#004B8D"),         r"TVS Electronics"),
    # Enterprise networking, India ISPs, smart home & wearables (Carbon Edge r31)
    "meraki":      ("Meraki",       ("mono", "Mk", "#67B346"),               r"Meraki"),
    "cisco":       ("Cisco",        ("icon", "cisco", "#1BA0D7"),            r"^Cisco Systems|^CISCO"),
    "aruba":       ("Aruba",        ("mono", "Ar", "#FF8300"),               r"Hewlett Packard Enterprise|Aruba Networks"),
    "ruijie":      ("Ruijie",       ("mono", "Rj", "#0067B8"),               r"Ruijie"),
    "bsnl":        ("BSNL",         ("mono", "B", "#0066B3"),                None),
    "act":         ("ACT",          ("mono", "AC", "#E31E24"),               None),
    "excitel":     ("Excitel",      ("mono", "Ex", "#E62E2D"),               None),
    "tapo":        ("Tapo",         ("mono", "Tp", "#00B6F0"),               None),
    "kasa":        ("Kasa",         ("mono", "Ks", "#16B3E8"),               None),
    "anker":       ("Anker",        ("mono", "Ak", "#00A9E0"),               r"Anker Innovations"),
    "ugreen":      ("UGREEN",       ("mono", "UG", "#00B140"),               r"Ugreen|UGREEN"),
    "roborock":    ("Roborock",     ("mono", "Rr", "#FF4A3D"),               r"Beijing Roborock|Roborock"),
    "dreame":      ("Dreame",       ("mono", "Dr", "INV"),                   r"Dreame Technology|Dreame"),
    "fireboltt":   ("Fire-Boltt",   ("mono", "FB", "#E53935"),               None),
    "boult":       ("Boult",        ("mono", "Bt", "#111111", "#ffffff"),    None),
    "portronics":  ("Portronics",   ("mono", "Pt", "#E31E24"),               None),
    "qubo":        ("Qubo",         ("glyph", "camera", "#FF5722"),          None),
    "atomberg":    ("Atomberg",     ("glyph", "iot", "#E65100"),             None),
    "wipro":       ("Wipro Smart",  ("glyph", "iot", "#005BAC"),             None),
    "marshall":    ("Marshall",     ("mono", "M", "#111111", "#ffffff"),     r"Zound Industries|Marshall"),
    "garmin":      ("Garmin",       ("icon", "garmin", "#007CC3"),           r"^Garmin"),
    "benq":        ("BenQ",         ("mono", "BQ", "#6B2D8F"),               r"^BenQ"),
    # Smart TVs, streaming boxes & gaming consoles/controllers (Carbon Edge r32)
    "firetv":      ("Fire TV",      ("glyph", "tv", "#FF9900"),              None),
    "googletv":    ("Google TV",    ("icon", "googletv", "#4285F4"),         None),
    "vizio":       ("VIZIO",        ("glyph", "tv", "#FF6600"),              r"^Vizio"),
    "toshiba":     ("Toshiba",      ("icon", "toshiba", "#FF0000"),          r"^Toshiba"),
    "sharp":       ("Sharp",        ("icon", "sharp", "#E60012"),            r"^SHARP CORP|\bSHARP\b"),
    "kodi":        ("Kodi",         ("icon", "kodi", "#17B2E7"),             None),
    "vu":          ("Vu TV",        ("glyph", "tv", "#1E40AF"),              None),
    "thomson":     ("Thomson",      ("glyph", "tv", "#0F172A", "#ffffff"),   None),
    "blaupunkt":   ("Blaupunkt",    ("glyph", "tv", "#005BAC"),              None),
    "steam":       ("Steam",        ("icon", "steam", "#1B2838"),            r"Valve Corp"),
    "razer":       ("Razer",        ("icon", "razer", "#44D62C"),            r"\bRazer\b"),
    "meta":        ("Meta",         ("icon", "meta", "#0082FB"),             r"Meta Platforms|Facebook Technologies|Oculus"),
    "logitech":    ("Logitech",     ("mono", "Lg", "#00B8FC"),               r"^Logitech"),
    "sennheiser":  ("Sennheiser",   ("icon", "sennheiser", "INV"),           r"Sennheiser"),
    "fitbit":      ("Fitbit",       ("icon", "fitbit", "#00B0B9"),           r"Fitbit"),
    "amazfit":     ("Amazfit",      ("glyph", "iot", "#FF5722"),             r"Huami|Zepp Health"),
    # Smart home appliances, ACs, fridges, washers, trimmers & homelab (Carbon Edge r32)
    "smartthings": ("SmartThings",  ("icon", "smartthings", "#15BFFF"),      None),
    "whirlpool":   ("Whirlpool",    ("glyph", "iot", "#EEB111", "#111111"),  r"Whirlpool"),
    "hitachi":     ("Hitachi",      ("icon", "hitachi", "#E60027"),          r"^Hitachi"),
    "daikin":      ("Daikin",       ("glyph", "iot", "#0097E0"),             r"Daikin"),
    "carrier":     ("Carrier",      ("glyph", "iot", "#005EB8"),             r"Carrier Corp|Carrier Global"),
    "voltas":      ("Voltas",       ("glyph", "iot", "#005BAC"),             None),
    "bluestar":    ("Blue Star",    ("glyph", "iot", "#004B93"),             None),
    "ifb":         ("IFB",          ("glyph", "iot", "#E31E24"),             None),
    "godrej":      ("Godrej",       ("glyph", "iot", "#9B26B6"),             None),
    "lloyd":       ("Lloyd",        ("glyph", "iot", "#005696"),             None),
    "gree":        ("Gree",         ("glyph", "iot", "#0066B3"),             r"Gree Electric"),
    "electrolux":  ("Electrolux",   ("glyph", "iot", "#011E41"),             r"Electrolux"),
    "dyson":       ("Dyson",        ("glyph", "iot", "INV"),                 r"^Dyson"),
    "philips":     ("Philips",      ("glyph", "iot", "#0B5ED7"),             r"\bPhilips\b"),
    "braun":       ("Braun",        ("glyph", "iot", "#111111", "#ffffff"),  r"^Braun"),
    "oralb":       ("Oral-B",       ("glyph", "iot", "#0057B8"),             None),
    "havells":     ("Havells",      ("glyph", "iot", "#E31E24"),             None),
    "crompton":    ("Crompton",     ("glyph", "iot", "#0066B3"),             None),
    "syska":       ("Syska",        ("glyph", "iot", "#E31E24"),             None),
    "aquaguard":   ("Aquaguard",    ("glyph", "iot", "#0085CA"),             None),
    "kent":        ("Kent",         ("glyph", "iot", "#0066B3"),             None),
    "levoit":      ("Levoit",       ("glyph", "iot", "#00A79D"),             None),
    "aqara":       ("Aqara",        ("glyph", "iot", "#FF6600"),             r"Lumi United|Aqara"),
    "switchbot":   ("SwitchBot",    ("glyph", "iot", "#E60012"),             None),
    "sonoff":      ("Sonoff",       ("glyph", "iot", "#0080FF"),             None),
    "zigbee":      ("Zigbee",       ("icon", "zigbee", "#EB0443"),           None),
    "tasmota":     ("Tasmota",      ("icon", "tasmota", "#1FA3EC"),          None),
    "tailscale":   ("Tailscale",    ("icon", "tailscale", "INV"),            None),
    "adguard":     ("AdGuard",      ("icon", "adguard", "#68BC71"),          None),
    "pihole":      ("Pi-hole",      ("icon", "pihole", "#96060C"),           None),
    "pfsense":     ("pfSense",      ("icon", "pfsense", "#212121"),          None),
    "opnsense":    ("OPNsense",     ("icon", "opnsense", "#D94F00"),         None),
    # Wi-Fi chip vendors: no brand shown, only a "computer" hint
    "_pc":         (None,           ("glyph", "pc", None),                   r"^Intel Corporate|^Liteon|^AzureWave|^Realtek"),
}

# Hostname rules, first match wins: (regex, brand key or None, device type)
HOST_RULES = [
    (r"iphone", "apple", "phone"),
    (r"ipad", "apple", "tablet"),
    (r"macbook|imac|mac-?mini|mac-?pro|mac-?studio|^mac\b", "apple", "pc"),
    (r"apple-?tv|appletv", "apple", "tv"),
    (r"homepod", "apple", "speaker"),
    (r"apple-?watch|ipod|airport|apple", "apple", None),
    # Smart TVs, set-top boxes & streaming sticks MUST precede phone/brand catch-alls
    (r"bravia|sony[-_ ]?(?:android[-_ ]?)?tv|^k-\d{2}[a-z0-9]+|^kd-\d{2}|^xr-\d{2}|^kdl-\d{2}", "sony", "tv"),
    (r"fire[-_ ]?(?:tv|stick)|firetv|firestick|^aft[a-z]{1,4}\b", "firetv", "tv"),
    (r"chromecast|google[-_ ]?tv|android[-_ ]?tv", "googletv", "tv"),
    (r"samsung[-_ ]?tv|tizen|\bqled\b|the[-_ ]?frame|^qn\d{2}[a-z]|^ua\d{2}[a-z]|^un\d{2}[a-z]", "samsung", "tv"),
    (r"lgwebos|webostv|lg[-_ ]?(?:tv|webos|oled|nanocell|qned)", "lg", "tv"),
    (r"(?:xiaomi|mi|redmi)[-_ ]?(?:tv|box|stick)|mitv|mibox|patchwall", "xiaomi", "tv"),
    (r"oneplus[-_ ]?tv", "oneplus", "tv"),
    (r"realme[-_ ]?tv", "realme", "tv"),
    (r"nokia[-_ ]?tv", "nokia", "tv"),
    (r"motorola[-_ ]?tv", "motorola", "tv"),
    (r"acer[-_ ]?tv", "acer", "tv"),
    (r"philips[-_ ]?tv|ambilight", "philips", "tv"),
    (r"\bvizio\b|smartcast", "vizio", "tv"),
    (r"toshiba[-_ ]?tv|toshiba", "toshiba", "tv"),
    (r"\bsharp[-_ ]?tv|aquos", "sharp", "tv"),
    (r"\bkodi\b|libreelec|coreelec", "kodi", "tv"),
    (r"\bvu[-_ ]?tv", "vu", "tv"),
    (r"thomson[-_ ]?tv|thomson", "thomson", "tv"),
    (r"blaupunkt", "blaupunkt", "tv"),
    (r"jiostb|jio[-_ ]?stb|jio[-_ ]?tv", "jio", "tv"),
    (r"xstream[-_ ]?box|airtel[-_ ]?xstream", "airtel", "tv"),
    (r"nvidia[-_ ]?shield", "nvidia", "tv"),
    # Gaming consoles, handhelds & controllers MUST precede generic PC/brand catch-alls
    (r"playstation|^ps[345]\b|^ps[345]-|dualsense|dualshock|ps-?portal|psvr", "playstation", "game"),
    (r"xbox|\bxsx\b|\bxss\b", "microsoft", "game"),
    (r"nintendo|switch[-_ ]?(?:2|oled|lite)?\b|joy-?con|\bwiiu?\b", "nintendo", "game"),
    (r"steam[-_ ]?deck|steamos|steam[-_ ]?controller|steamlink", "steam", "game"),
    (r"rog[-_ ]?ally", "asus", "game"),
    (r"legion[-_ ]?go", "lenovo", "game"),
    (r"msi[-_ ]?claw", "msi", "game"),
    (r"razer|kishi|wolverine", "razer", "game"),
    (r"oculus|meta[-_ ]?quest|\bquest[-_ ]?[23s]\b", "meta", "game"),
    (r"logitech[-_ ]?g\b|\blogi[-_ ]?g\b|g(?:29|920|923)\b", "logitech", "game"),
    # Appliances, fridges, washers, ACs, trimmers & personal care before phone/PC rules
    (r"samsung[-_ ]?(?:washer|fridge|ac|air|eco|windfree|bespoke|family[-_ ]?hub)|ecobubble|windfree", "samsung", "iot"),
    (r"smartthings", "smartthings", "iot"),
    (r"lg[-_ ]?(?:thinq|washer|fridge|ac|dryer|purifier)|thinq", "lg", "iot"),
    (r"philips[-_ ]?(?:oneblade|sonicare|trimmer|shaver|purifier|air|hue)", "philips", "iot"),
    (r"oneblade|sonicare", "philips", "iot"),
    (r"\bbraun\b", "braun", "iot"),
    (r"oral[-_ ]?b", "oralb", "iot"),
    (r"whirlpool", "whirlpool", "iot"),
    (r"hitachi", "hitachi", "iot"),
    (r"daikin", "daikin", "iot"),
    (r"carrier", "carrier", "iot"),
    (r"voltas", "voltas", "iot"),
    (r"blue[-_ ]?star|bluestar", "bluestar", "iot"),
    (r"\bifb\b", "ifb", "iot"),
    (r"godrej", "godrej", "iot"),
    (r"\blloyd\b", "lloyd", "iot"),
    (r"\bgree\b", "gree", "iot"),
    (r"electrolux", "electrolux", "iot"),
    (r"\bdyson\b", "dyson", "iot"),
    (r"havells", "havells", "iot"),
    (r"crompton", "crompton", "iot"),
    (r"syska", "syska", "iot"),
    (r"aquaguard|eureka[-_ ]?forbes", "aquaguard", "iot"),
    (r"\bkent[-_ ]?(?:ro|purifier|cam)", "kent", "iot"),
    (r"levoit", "levoit", "iot"),
    (r"\baqara\b", "aqara", "iot"),
    (r"switchbot", "switchbot", "iot"),
    (r"sonoff|ewelink", "sonoff", "iot"),
    (r"tasmota", "tasmota", "iot"),
    (r"zigbee|z2m", "zigbee", "iot"),
    (r"amazfit|\bzepp\b", "amazfit", "iot"),
    (r"fitbit", "fitbit", "iot"),
    # Tablets MUST precede phone/brand catch-alls
    (r"galaxy[-_ ]?tab|^sm-[txp]\d{3}", "samsung", "tablet"),
    (r"(?:xiaomi|mi|redmi|poco)[-_ ]?pad", "xiaomi", "tablet"),
    (r"oneplus[-_ ]?pad", "oneplus", "tablet"),
    (r"realme[-_ ]?pad", "realme", "tablet"),
    (r"oppo[-_ ]?pad", "oppo", "tablet"),
    (r"(?:vivo|iqoo)[-_ ]?pad", "vivo", "tablet"),
    (r"matepad", "huawei", "tablet"),
    (r"pixel[-_ ]?tablet", "google", "tablet"),
    (r"lenovo[-_ ]?tab|yoga[-_ ]?tab|ideatab", "lenovo", "tablet"),
    (r"kindle", "amazon", "tablet"),
    (r"roborock", "roborock", "iot"),
    (r"dreame", "dreame", "iot"),
    (r"tapo[-_ ]?(?:c\d+|tc\d+)|tapo-cam", "tapo", "camera"),
    (r"\btapo\b", "tapo", "iot"),
    (r"\bkasa\b", "kasa", "iot"),
    (r"redmi|xiaomi|^mi[-_ ]|^mi\d|poco|mijia|miwifi|xiaoai|zhimi|chuangmi|yeelink|lumi-|viomi|^m2[01]\d{2}[a-z0-9]+|^2[1-9]\d{2}[0-9a-z]{5,}[ig]$", "xiaomi", None),
    (r"honor", "honor", "phone"),
    (r"huawei|matebook|harmony", "huawei", None),
    (r"samsung|galaxy|^sm-[a-z]\d", "samsung", None),
    (r"oneplus|\bnord\b|^kb200[0135]|^le21[012][0135]|^dn210[13]|^iv2201|^ac200[13]", "oneplus", "phone"),
    (r"realme|^rmx\d|\bnarzo\b", "realme", "phone"),
    (r"oppo|^cph\d|^pd[a-z]m\d|^pexm\d", "oppo", "phone"),
    (r"iqoo|^i[12]\d{3}(?:[a-z]?$|\.)", "iqoo", "phone"),
    (r"vivo|^v[12]\d{3}(?:[a-z]?$|\.)|^pd\d{4}", "vivo", "phone"),
    (r"infinix|^x6\d{2}[a-z]?", "infinix", "phone"),
    (r"\btecno\b", "tecno", "phone"),
    (r"\bitel\b", "itel", "phone"),
    (r"\blava[-_ ]", "lava", "phone"),
    (r"meizu", "meizu", "phone"),
    (r"xperia", "sony", "phone"),
    (r"pixel|google|nest-?(hub|mini|audio|wifi)", "google", None),
    (r"echo|alexa|amazon", "amazon", "speaker"),
    (r"nintendo", "nintendo", "game"),
    (r"proxmox|\bpve\b", "proxmox", "pc"),
    (r"truenas|freenas", "truenas", "nas"),
    (r"\bunraid\b", "unraid", "nas"),
    (r"homeassistant|home[-_ ]?assistant|\bhassio\b", "homeassistant", "iot"),
    (r"\bplex\b", "plex", "nas"),
    (r"tailscale", "tailscale", "pc"),
    (r"adguard", "adguard", "pc"),
    (r"pihole|pi-?hole", "pihole", "pc"),
    (r"pfsense", "pfsense", "router"),
    (r"opnsense", "opnsense", "router"),
    (r"ugreen[-_ ]?(?:nas|dx)|naslink", "ugreen", "nas"),
    (r"\bugreen\b", "ugreen", None),
    (r"\bopenwrt\b", "openwrt", "router"),
    (r"\bubuntu\b", "ubuntu", "pc"),
    (r"\bdebian\b", "debian", "pc"),
    (r"\bfedora\b", "fedora", "pc"),
    (r"^desktop-|^laptop-|^win-|windows|surface", "windows", "pc"),
    (r"beelink|ser\d", "beelink", "pc"),
    (r"minisforum", "minisforum", "pc"),
    (r"gigabyte|aorus", "gigabyte", "pc"),
    (r"asrock", "asrock", "pc"),
    (r"biostar", "biostar", "pc"),
    (r"nvidia[-_ ]?shield", "nvidia", "tv"),
    (r"bravia", "sony", "tv"),
    (r"lenovo|thinkpad|thinkbook|legion|yoga", "lenovo", "pc"),
    (r"dell|xps|inspiron|latitude|optiplex|vostro|precision|alienware", "dell", "pc"),
    (r"^hp[-_].*(?:printer|jet)|laserjet|deskjet|officejet|neverstop|smart[-_ ]?tank|ink[-_ ]?tank|^hp[0-9a-f]{6}\b", "hp", "printer"),
    (r"^hp[-_]|hewlett|envy|pavilion|elitebook|probook|victus|omen|spectre", "hp", "pc"),
    (r"(?:asus|rt-|gt-|zenwifi|rog[-_ ]?rapture).*(?:router|wifi|ax|be)|^rt-(?:ax|ac|be)\d+", "asus", "router"),
    (r"asus|rog-|zenbook|vivobook|tuf[-_ ]?gaming", "asus", "pc"),
    (r"tp-?link|^tl-|deco|archer|omada", "tplink", "router"),
    (r"raspberry|^rpi|raspi", "raspberrypi", "pc"),
    (r"synology|diskstation|^ds\d{3}", "synology", "nas"),
    (r"qnap", "qnap", "nas"),
    (r"^esp[-_]|esp32|esp8266|tasmota|espressif", "espressif", "iot"),
    (r"shelly", "shelly", "iot"),
    (r"bosch", "bosch", "iot"),
    (r"tuya|smartlife", "tuya", "iot"),
    (r"lgwebos|^lg[-_]", "lg", "tv"),
    (r"roku", "roku", "tv"),
    (r"dji", "dji", None),
    (r"unifi|ubnt|ubiquiti", "ubiquiti", None),
    (r"meraki", "meraki", "router"),
    (r"cisco|catalyst|aironet", "cisco", "router"),
    (r"aruba|instant-?on", "aruba", "router"),
    (r"ruijie|reyee", "ruijie", "router"),
    (r"hue-?bridge|philips-?hue", "philipshue", "iot"),
    (r"hisense|vidaa", "hisense", "tv"),
    (r"tcl", "tcl", "tv"),
    (r"midea", "midea", "iot"),
    (r"haier", "haier", "iot"),
    (r"panasonic", "panasonic", "tv"),
    (r"zte", "zte", None),
    (r"jio|jidu|jiostb|jiocentrum|airfiber", "jio", None),
    (r"airtel|xstream", "airtel", None),
    (r"bsnl", "bsnl", "router"),
    (r"excitel", "excitel", "router"),
    (r"motorola|\bmoto[-_ ]|^xt\d{4}", "motorola", "phone"),
    (r"nothing[-_ ]?phone|\bphone\s*\([123]a?\)|\bcmf\b|^a06[35]|^a142", "nothing", "phone"),
    (r"nokia|\bhmd\b", "nokia", "phone"),
    (r"\bboat\b|airdopes", "boat", "speaker"),
    (r"colorfit|\bnoise[-_ ]", "noise", "iot"),
    (r"fire[-_ ]?boltt", "fireboltt", "iot"),
    (r"\bboult\b", "boult", "speaker"),
    (r"portronics", "portronics", "speaker"),
    (r"marshall", "marshall", "speaker"),
    (r"garmin", "garmin", "iot"),
    (r"zebronics|\bzeb[-_ ]", "zebronics", None),
    (r"\bjbl\b", "jbl", "speaker"),
    (r"\bbose\b", "bose", "speaker"),
    (r"acer|nitro|predator|aspire|swift", "acer", "pc"),
    (r"\bmsi\b|katana|stealth|cyborg", "msi", "pc"),
    (r"gl-?mt\d+|gl-?ax\d+|glinet|flint", "glinet", "router"),
    (r"netgear|orbi|nighthawk", "netgear", "router"),
    (r"linksys|velop", "linksys", "router"),
    (r"d-?link|^dir-|^dap-", "dlink", "router"),
    (r"tenda", "tenda", "router"),
    (r"mercusys", "mercusys", "router"),
    (r"\bcudy\b", "cudy", "router"),
    (r"\bnetis\b", "netis", "router"),
    (r"syrotech", "syrotech", "router"),
    (r"digisol", "digisol", "router"),
    (r"genexis", "genexis", "router"),
    (r"mikrotik|routeros", "mikrotik", "router"),
    (r"\bqubo\b", "qubo", "camera"),
    (r"atomberg", "atomberg", "iot"),
    (r"\bwipro\b", "wipro", "iot"),
    (r"cp[-_ ]?plus|^cp[-_ ](unr|unc|uvr)", "cpplus", "camera"),
    (r"hikvision", "hikvision", "camera"),
    (r"dahua", "dahua", "camera"),
    (r"ezviz", "ezviz", "camera"),
    (r"imou", "imou", "camera"),
    (r"uniview|^unv[-_ ]", "uniview", "camera"),
    (r"epson|ecotank", "epson", "printer"),
    (r"canon|pixma|imageclass|^lbp\d", "canon", "printer"),
    (r"brother|^(?:dcp|mfc|hl)-?[l\d]", "brother", "printer"),
    (r"pantum", "pantum", "printer"),
    (r"kyocera|ecosys", "kyocera", "printer"),
    (r"ricoh", "ricoh", "printer"),
    (r"xerox", "xerox", "printer"),
    (r"konica|bizhub", "konicaminolta", "printer"),
    (r"lexmark", "lexmark", "printer"),
    (r"zebra[-_ ]?(?:zd|zt|gk|zp|zq|printer)", "zebra", "printer"),
    (r"\btvs[-_ ]?e\b", "tvse", "printer"),
    (r"sennheiser|momentum", "sennheiser", "speaker"),
    (r"\blogitech\b", "logitech", None),
    (r"\bphilips\b", "philips", "iot"),
    (r"\bsony\b", "sony", None),
    (r"sonos", "sonos", "speaker"),
    (r"^android|android-", "android", "phone"),
    (r"nas\b", None, "nas"),
    (r"\blinux\b|homelab|ubuntu|docker|raspberry", "linux", "pc"),
    # brandless device types
    (r"router|gateway|repeater|extender|\bopenwrt\b", None, "router"),
    (r"printer|epson|canon|brother|pantum|kyocera|ricoh|xerox|lexmark|ecotank|pixma|laserjet", None, "printer"),
    (r"camera|ipcam|^ipc|ezviz|hikvision|imou|xiaovv|qubo", None, "camera"),
    (r"gamepad|controller|joystick|dualsense|dualshock|joy-?con", None, "game"),
    (r"trimmer|shaver|groomer|oneblade|toothbrush|fridge|refrigerator|washer|washing|dryer|dishwasher|aircon|thermostat|purifier|humidifier|vacuum|bulb|plug|switch|sensor|doorbell|geyser", None, "iot"),
    (r"tv\b|-tv|tv-|电视", None, "tv"),
    (r"speaker|sonos", None, "speaker"),
    (r"phone|手机", None, "phone"),
    (r"pad\b|tablet|平板", None, "tablet"),
    (r"pc\b|desktop|laptop|notebook|workstation|电脑", None, "pc"),
]


def fetch(url, dest):
    if os.path.exists(dest):
        return dest
    req = urllib.request.Request(url, headers={"User-Agent": "carbon-theme-build"})
    with urllib.request.urlopen(req, timeout=120) as r, open(dest, "wb") as f:
        f.write(r.read())
    return dest


def main():
    os.makedirs(CACHE, exist_ok=True)

    # --- icons -----------------------------------------------------------
    paths = {}
    for key, (_, style, _) in BRANDS.items():
        if style[0] != "icon":
            continue
        slug = style[1]
        svg = open(fetch(f"{SI_BASE}/icons/{slug}.svg", os.path.join(CACHE, slug + ".svg")), encoding="utf-8").read()
        m = re.search(r'<path d="([^"]+)"', svg)
        if not m:
            sys.exit(f"no path in {slug}.svg")
        paths[key] = m.group(1)

    # --- OUI -------------------------------------------------------------
    oui_csv = fetch(OUI_URL, os.path.join(CACHE, "oui.csv"))
    rules = [(k, re.compile(v[2], re.IGNORECASE)) for k, v in BRANDS.items() if v[2]]
    prefixes = {k: set() for k, _ in rules}
    with open(oui_csv, encoding="utf-8", errors="replace") as f:
        for row in csv.DictReader(f):
            if row.get("Registry") != "MA-L":
                continue
            org = row.get("Organization Name", "")
            for k, rx in rules:
                if rx.search(org):
                    prefixes[k].add(row["Assignment"].strip().upper())
                    break

    oui = {}
    for k, s in prefixes.items():
        if not s:
            continue
        raw = b"".join(bytes.fromhex(p) for p in sorted(s))
        oui[k] = base64.b64encode(raw).decode("ascii")

    # --- emit ------------------------------------------------------------
    brands = {}
    for key, (name, style, _) in BRANDS.items():
        b = {"n": name}
        kind = style[0]
        bg = style[2] if len(style) > 2 else None
        if bg == "INV":
            b["inv"] = 1
        elif bg:
            b["bg"] = bg
        if kind == "icon":
            b["p"] = paths[key]
        elif kind == "mono":
            b["m"] = style[1]
            if len(style) > 3:
                b["fg"] = style[3]
        else:
            b["g"] = style[1]
        brands[key] = b

    host = [[rx, k, t] for rx, k, t in HOST_RULES]

    js = (
        "/*!\n"
        " * Carbon — brand data for the connected-devices list (generated by scripts/gen-brands.py).\n"
        f" * Brand glyphs: Simple Icons {SI_VERSION} (CC0 1.0). All trademarks belong to their owners.\n"
        " * MAC prefixes: IEEE Registration Authority MA-L registry.\n"
        " */\n"
        "(function (C) {\n"
        "\t'use strict';\n"
        f"\tC.BRAND_DATA = {json.dumps({'brands': brands, 'host': host, 'oui': oui}, separators=(',', ':'), ensure_ascii=False)};\n"
        "\tif (typeof C.onBrands === 'function') C.onBrands();\n"
        "})(window.Carbon = window.Carbon || {});\n"
    )
    with open(OUT, "w", encoding="utf-8") as f:
        f.write(js)

    total = sum(len(s) for s in prefixes.values())
    print(f"wrote {OUT}: {len(js) // 1024} KB, {len(brands)} brands, {len(paths)} icons, {total} OUI prefixes")


if __name__ == "__main__":
    main()
