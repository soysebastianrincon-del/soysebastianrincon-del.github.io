"""Genera las ilustraciones propias de Since (SVG) en img/ilustraciones/.
Uso: python3 _herramientas/ilustraciones.py
Cada pieza va sobre su propia tarjeta oscura para verse bien en fondos negros, claros o amarillos.
Son decorativas: no muestran datos de clientes."""
from pathlib import Path

OUT = Path(__file__).resolve().parent.parent / "img" / "ilustraciones"
OUT.mkdir(parents=True, exist_ok=True)

N, N2, N3 = "#141416", "#1E1E22", "#2A2A30"
G, G2 = "#5C5C66", "#8E8E98"
B, A, V, AZ, R = "#F4F2EC", "#FFC302", "#25D366", "#4285F4", "#EA4335"
F = "Arial, Helvetica, sans-serif"


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def t(x, y, s, size=14, fill=B, w=700, anchor="start"):
    return f'<text x="{x}" y="{y}" font-family="{F}" font-size="{size}" font-weight="{w}" fill="{fill}" text-anchor="{anchor}">{esc(s)}</text>'


def r(x, y, w, h, fill, rx=6, extra=""):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{rx}" fill="{fill}" {extra}/>'


def c(x, y, rad, fill, extra=""):
    return f'<circle cx="{x}" cy="{y}" r="{rad}" fill="{fill}" {extra}/>'


def p(d, fill="none", stroke=None, sw=3, extra=""):
    s = f' stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"' if stroke else ""
    return f'<path d="{d}" fill="{fill}"{s} {extra}/>'


def svg(w, h, body, fondo=True):
    bg = r(1, 1, w - 2, h - 2, N, 28, f'stroke="{N3}" stroke-width="2"') if fondo else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" width="{w}" height="{h}">{bg}{body}</svg>'


def visto(x, y, col=N, s=1.0):
    return p(f"M{x} {y} l{6*s} {6*s} l{11*s} {-12*s}", stroke=col, sw=3.2 * s)


def burbuja(x, y, w, h, fill, texto, col=N, size=13, cola="izq"):
    tail = (f"M{x+14} {y+h} l-6 10 l16 -10z" if cola == "izq" else f"M{x+w-14} {y+h} l6 10 l-16 -10z")
    return r(x, y, w, h, fill, 14) + p(tail, fill=fill) + t(x + 14, y + h / 2 + size * .36, texto, size, col, 700)


def estrellas(x, y, n=5, size=16, col=A):
    out = []
    for i in range(n):
        cx = x + i * (size + 4)
        pts = []
        import math
        for k in range(10):
            ang = math.pi / 2 + k * math.pi / 5
            rad = size / 2 if k % 2 == 0 else size / 4.6
            pts.append(f"{cx + rad*math.cos(ang):.1f},{y - rad*math.sin(ang):.1f}")
        out.append(f'<polygon points="{" ".join(pts)}" fill="{col}"/>')
    return "".join(out)


def logo_wa(x, y, rad=13):
    return c(x, y, rad, V) + p(f"M{x-5} {y+5} l-2 5 l5 -2", fill=B) + c(x, y, rad - 5, "none", f'stroke="{B}" stroke-width="2.2"')


def tel(x, y, w, h, fill=N2):
    return r(x, y, w, h, fill, 22, f'stroke="{G}" stroke-width="3"') + r(x + w / 2 - 18, y + 10, 36, 6, G, 3)


def pin(x, y, col=A):
    return p(f"M{x} {y+26} C{x-4} {y+18} {x-16} {y+10} {x-16} {y} a16 16 0 0 1 32 0 C{x+16} {y+10} {x+4} {y+18} {x} {y+26}z", fill=col) + c(x, y, 6, N)


# ---------- GRUPOS (320 x 320) ----------
G_ = {}

G_["web"] = svg(320, 320,
    r(28, 46, 230, 170, N2, 14, f'stroke="{G}" stroke-width="2"') + r(28, 46, 230, 30, N3, 14) + r(28, 62, 230, 14, N3, 0)
    + c(46, 61, 5, R) + c(62, 61, 5, A) + c(78, 61, 5, V) + r(96, 54, 140, 15, N, 7) + t(106, 65, "tunegocio.mx", 10, G2, 700)
    + t(46, 112, "Diseño web", 19, B, 800) + t(46, 134, "que vende", 19, A, 800)
    + r(46, 148, 120, 7, G, 3) + r(46, 162, 92, 7, G, 3) + r(46, 182, 88, 24, A, 12) + t(90, 198, "Cotizar", 12, N, 800, "middle")
    + tel(196, 120, 96, 168, N) + r(208, 146, 72, 44, A, 8) + r(208, 200, 60, 7, G, 3) + r(208, 213, 44, 7, G, 3)
    + r(208, 240, 72, 26, V, 13) + t(244, 257, "WhatsApp", 10, N, 800, "middle"))

G_["redes"] = svg(320, 320,
    tel(36, 30, 150, 262) + c(60, 64, 11, A) + r(78, 58, 70, 8, B, 4) + r(78, 70, 40, 6, G, 3)
    + r(48, 86, 126, 118, A, 10) + p("M48 186 L92 140 L122 168 L144 150 L174 180 L174 194 a10 10 0 0 1 -10 10 L58 204 a10 10 0 0 1 -10 -10z", fill=N)
    + c(150, 112, 12, B)
    + p("M58 226 c0-7 9-9 11-3 c2-6 11-4 11 3 c0 6-11 12-11 12 s-11-6-11-12z", fill=R) + p("M94 222 h18 v12 h-12 l-6 5z", stroke=B, sw=2.5)
    + r(48, 250, 110, 7, G, 3) + r(48, 263, 80, 7, G, 3)
    + burbuja(150, 98, 150, 38, B, "¿Envían a CDMX?", N, 12)
    + burbuja(170, 152, 126, 38, A, "¡Sí! Escríbenos", N, 12, "der")
    + r(186, 214, 104, 52, N2, 12, f'stroke="{G}" stroke-width="2"') + p("M222 228 l22 12 l-22 12z", fill=B) + c(262, 228, 4, "#25F4EE") + c(268, 236, 4, "#FE2C55"))

G_["pauta"] = svg(320, 320,
    r(26, 34, 178, 214, N2, 14, f'stroke="{G}" stroke-width="2"') + c(48, 58, 11, A) + t(66, 56, "Tu negocio", 12, B, 800) + t(66, 70, "Patrocinado", 10, G2, 700)
    + r(38, 82, 154, 92, A, 8) + t(54, 118, "Agenda", 20, N, 900) + t(54, 142, "tu cita hoy", 20, N, 900)
    + r(38, 186, 154, 7, G, 3) + r(38, 200, 110, 7, G, 3) + r(38, 216, 154, 22, V, 11) + t(115, 231, "Enviar mensaje", 11, N, 800, "middle")
    + p("M206 150 C240 150 236 196 266 196", stroke=A, sw=3, extra='stroke-dasharray="6 6"') + p("M258 188 l10 8 l-10 8", stroke=A, sw=3)
    + logo_wa(272, 160, 14)
    + burbuja(170, 236, 134, 40, B, "Hola, vi su anuncio", N, 11, "der"))

G_["seo"] = svg(320, 320,
    r(26, 34, 268, 40, B, 20) + c(50, 54, 9, "none", f'stroke="{N}" stroke-width="3"') + p("M57 61 l7 7", stroke=N, sw=3) + t(70, 59, "agencia de marketing cdmx", 13, N, 700)
    + r(26, 92, 268, 70, N2, 12, f'stroke="{A}" stroke-width="3"') + r(40, 104, 28, 18, A, 6) + t(54, 118, "#1", 12, N, 900, "middle")
    + t(78, 118, "tunegocio.mx", 11, G2, 700) + t(40, 144, "Tu negocio | Lo que vendes", 15, "#8AB4F8", 700)
    + r(26, 176, 268, 52, N2, 12) + r(40, 190, 90, 7, G, 3) + r(40, 204, 200, 7, N3, 3)
    + r(26, 240, 268, 52, N2, 12) + r(40, 254, 70, 7, G, 3) + r(40, 268, 180, 7, N3, 3)
    + pin(262, 184))

G_["salud"] = svg(320, 320,
    r(30, 44, 200, 210, N2, 16, f'stroke="{G}" stroke-width="2"') + r(30, 44, 200, 44, A, 16) + r(30, 70, 200, 18, A, 0)
    + t(48, 73, "Agenda", 18, N, 900) + r(70, 34, 8, 22, B, 4) + r(182, 34, 8, 22, B, 4)
    + "".join(r(48 + (i % 5) * 34, 104 + (i // 5) * 34, 26, 26, (A if i == 8 else N3), 7) for i in range(15))
    + r(116, 206, 168, 64, B, 16) + c(146, 238, 16, V) + visto(139, 238, B)
    + t(170, 233, "Cita confirmada", 13, N, 800) + t(170, 252, "Mañana 10:00", 12, G, 700)
    + r(246, 46, 46, 46, B, 12) + r(264, 54, 10, 30, R, 2) + r(254, 64, 30, 10, R, 2))

G_["ia"] = svg(320, 320,
    burbuja(28, 40, 170, 42, B, "¿Cuánto cuesta?", N, 14, "izq")
    + r(92, 104, 202, 96, A, 16) + p("M280 200 l6 12 l-20 -12z", fill=A)
    + t(108, 130, "Desde $5,900 MXN", 15, N, 900) + t(108, 152, "+ IVA al mes. ¿Te", 13, N, 700) + t(108, 172, "agendo una llamada?", 13, N, 700)
    + burbuja(28, 226, 110, 42, B, "¡Sí, va!", N, 14, "izq")
    + p("M262 238 l6 -16 l6 16 l16 6 l-16 6 l-6 16 l-6 -16 l-16 -6z", fill=A) + p("M226 268 l3 -8 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3z", fill=B)
    + c(62, 136, 22, N3) + t(62, 142, "IA", 15, A, 900, "middle"))

G_["carta"] = svg(320, 320,
    r(36, 34, 160, 250, B, 14) + t(116, 74, "Menú", 24, N, 900, "middle") + r(76, 86, 80, 4, A, 2)
    + "".join(r(56, 112 + i * 34, 82, 8, G, 4) + r(150, 112 + i * 34, 28, 8, A, 4) + r(56, 125 + i * 34, 60, 6, G2, 3) for i in range(5))
    + c(240, 192, 58, N2, f'stroke="{G}" stroke-width="3"') + c(240, 192, 40, A) + c(226, 182, 9, N) + c(252, 200, 7, N) + c(236, 208, 6, R)
    + p("M224 108 c-8 -12 8 -16 0 -30 M244 108 c-8 -12 8 -16 0 -30 M264 108 c-8 -12 8 -16 0 -30", stroke=G2, sw=3))

G_["ficha"] = svg(320, 320,
    r(30, 36, 260, 248, N2, 16, f'stroke="{G}" stroke-width="2"') + r(30, 36, 260, 84, A, 16) + r(30, 100, 260, 20, A, 0) + pin(160, 62, N)
    + t(48, 148, "Tu negocio", 18, B, 900) + t(48, 172, "5,0", 13, B, 800) + estrellas(80, 168, 5, 12)
    + t(48, 194, "Abierto ahora", 12, V, 800)
    + "".join(r(48 + i * 80, 214, 66, 52, N3, 12) + c(81 + i * 80, 233, 9, "none", f'stroke="{A}" stroke-width="3"') for i in range(3))
    + t(81, 258, "Llamar", 10, B, 700, "middle") + t(161, 258, "Cómo llegar", 10, B, 700, "middle") + t(241, 258, "Sitio web", 10, B, 700, "middle"))

G_["reserva"] = svg(320, 320,
    r(30, 40, 260, 180, N2, 16, f'stroke="{G}" stroke-width="2"') + t(50, 72, "Diciembre", 16, B, 900) + p("M250 62 l8 8 l-8 8 M234 62 l-8 8 l8 8", stroke=G2, sw=3)
    + "".join(t(58 + i * 32, 98, d, 11, G2, 700, "middle") for i, d in enumerate("LMMJVSD"))
    + "".join((c(58 + (i % 7) * 32, 122 + (i // 7) * 28, 13, A) if i == 17 else "") + t(58 + (i % 7) * 32, 127 + (i // 7) * 28, str(i + 1), 12, N if i == 17 else B, 700, "middle") for i in range(28))
    + r(60, 236, 200, 48, A, 24) + t(160, 266, "Reservar", 17, N, 900, "middle") + c(268, 236, 18, V) + visto(260, 236, B))

G_["auto"] = svg(320, 320,
    p("M40 200 l20 -50 c6 -14 16 -20 32 -20 h110 c14 0 24 6 32 18 l30 42 h14 c8 0 12 6 12 12 v18 h-250 v-12 c0 -4 0 -8 0 -8z", fill=B)
    + p("M88 148 h48 v32 h-66z M150 148 h52 l24 32 h-76z", fill=N3)
    + c(100, 232, 26, N) + c(100, 232, 12, G2) + c(232, 232, 26, N) + c(232, 232, 12, G2)
    + r(176, 40, 118, 56, A, 12) + c(192, 68, 6, N) + t(204, 63, "Desde", 11, N, 700) + t(204, 82, "$289,900", 15, N, 900)
    + r(40, 272, 240, 8, N3, 4))

G_["casa"] = svg(320, 320,
    p("M50 150 L140 74 L230 150", stroke=A, sw=10) + r(70, 144, 140, 120, B, 4) + r(122, 196, 36, 68, N3, 3) + r(86, 164, 28, 26, AZ, 3) + r(166, 164, 28, 26, AZ, 3)
    + r(186, 210, 112, 70, N2, 12, f'stroke="{G}" stroke-width="2"') + t(200, 236, "3 rec · 2 baños", 12, B, 800) + t(200, 260, "Agendar visita", 12, A, 800)
    + c(258, 84, 26, A) + c(250, 84, 9, N) + r(262, 80, 22, 8, N, 2))

G_["carrito"] = svg(320, 320,
    r(30, 36, 150, 196, N2, 14, f'stroke="{G}" stroke-width="2"') + r(44, 50, 122, 96, A, 10) + c(105, 98, 26, N) + c(105, 98, 12, A)
    + r(44, 160, 90, 9, B, 4) + t(44, 194, "$1,250", 18, B, 900) + r(44, 206, 122, 16, N3, 8)
    + p("M190 128 h22 l22 92 h72", stroke=B, sw=6) + p("M220 148 h88 l-14 52 h-62z", fill=A) + c(244, 240, 11, B) + c(292, 240, 11, B)
    + r(30, 252, 260, 40, V, 20) + t(160, 278, "Pagar en línea", 15, N, 900, "middle"))

G_["marca"] = svg(320, 320,
    c(118, 128, 78, "none", f'stroke="{G}" stroke-width="2" stroke-dasharray="4 6"') + c(118, 128, 48, "none", f'stroke="{G}" stroke-width="2" stroke-dasharray="4 6"')
    + p("M40 128 h156 M118 50 v156", stroke=N3, sw=2)
    + p("M88 98 h60 l-30 30 l30 30 h-60 l30 -30z", fill=A)
    + t(228, 112, "Aa", 46, B, 900) + t(230, 136, "Tipografía", 11, G2, 700)
    + "".join(r(40 + i * 64, 236, 52, 52, col, 12) for i, col in enumerate([A, B, N3, "#0E0E10"]))
    + r(232, 236, 52, 52, N, 12, f'stroke="{G}" stroke-width="2"'))

# ---------- PANTALLAS (440 x 320) ----------
P_ = {}

P_["plan"] = svg(440, 320,
    t(28, 50, "Plan de 90 días", 18, B, 900) + r(300, 32, 112, 26, A, 13) + t(356, 50, "En pesos", 12, N, 800, "middle")
    + "".join(r(28 + i * 132, 74, 120, 216, N2, 12) + t(44 + i * 132, 100, f"Mes {i+1}", 13, A, 800) for i in range(3))
    + r(40, 114, 96, 34, B, 8) + t(50, 136, "Meta Ads", 12, N, 800)
    + r(40, 156, 96, 34, N3, 8) + t(50, 178, "Contenido", 12, B, 800)
    + r(172, 114, 96, 34, B, 8) + t(182, 136, "Google Ads", 12, N, 800)
    + r(172, 156, 96, 34, N3, 8) + t(182, 178, "Landing", 12, B, 800)
    + r(304, 114, 96, 34, A, 8) + t(314, 136, "Escalar", 12, N, 800)
    + r(304, 156, 96, 34, N3, 8) + t(314, 178, "Reporte", 12, B, 800)
    + "".join(r(40 + i * 132, 204, 70, 7, G, 3) + r(40 + i * 132, 218, 50, 7, G, 3) for i in range(3))
    + c(56, 262, 12, V) + visto(50, 262, B, .8) + c(188, 262, 12, V) + visto(182, 262, B, .8) + c(320, 262, 12, N3))

P_["redes"] = G_["redes"].replace('viewBox="0 0 320 320" width="320" height="320"', 'viewBox="-60 0 440 320" width="440" height="320"').replace(
    f'<rect x="1" y="1" width="318" height="318" rx="28" fill="{N}"', f'<rect x="-59" y="1" width="438" height="318" rx="28" fill="{N}"')

P_["anuncios"] = svg(440, 320,
    r(28, 30, 384, 36, B, 18) + t(50, 53, "dentista en guadalajara", 13, N, 700)
    + r(28, 82, 250, 110, N2, 12, f'stroke="{A}" stroke-width="2.5"') + t(44, 106, "Patrocinado", 11, B, 900) + t(44, 124, "tunegocio.mx", 11, G2, 700)
    + t(44, 150, "Agenda tu valoración hoy", 15, "#8AB4F8", 700) + r(44, 164, 200, 7, G, 3) + r(44, 176, 150, 7, G, 3)
    + r(28, 206, 250, 84, N2, 12) + r(44, 226, 110, 8, G, 4) + r(44, 244, 210, 7, N3, 3) + r(44, 258, 170, 7, N3, 3)
    + r(296, 82, 116, 208, N2, 12) + t(310, 106, "Mensajes", 12, B, 800)
    + "".join(r(312 + i * 24, 270 - hh, 16, hh, (A if i == 3 else G), 4) for i, hh in enumerate([46, 70, 92, 132])))

P_["seo"] = svg(440, 320,
    t(28, 50, "Clics desde Google", 16, B, 900) + r(318, 30, 94, 28, N3, 14) + t(365, 49, "12 meses", 11, B, 700, "middle")
    + "".join(p(f"M28 {120 + i*44} H412", stroke=N3, sw=1.5) for i in range(4))
    + p("M28 262 L80 248 L130 252 L180 222 L230 214 L280 180 L330 160 L380 120 L412 104 L412 290 L28 290z", fill="#2A2410")
    + p("M28 262 L80 248 L130 252 L180 222 L230 214 L280 180 L330 160 L380 120 L412 104", stroke=A, sw=4)
    + c(380, 120, 8, A) + r(300, 72, 100, 30, B, 15) + t(350, 92, "Posición 1", 12, N, 900, "middle"))

P_["web"] = svg(440, 320,
    r(36, 30, 300, 190, N2, 12, f'stroke="{G}" stroke-width="3"') + p("M16 230 h340 l-14 16 h-312z", fill=G) + r(36, 30, 300, 26, N3, 12) + r(36, 44, 300, 12, N3, 0)
    + c(54, 43, 5, R) + c(70, 43, 5, A) + c(86, 43, 5, V)
    + t(56, 98, "Tu negocio en línea", 20, B, 900) + r(56, 112, 180, 8, G, 4) + r(56, 126, 140, 8, G, 4)
    + r(56, 146, 92, 28, A, 14) + t(102, 165, "Cotizar", 12, N, 800, "middle")
    + r(230, 140, 90, 64, A, 8) + r(56, 186, 70, 22, N3, 6) + r(134, 186, 70, 22, N3, 6)
    + tel(330, 108, 92, 180, N) + r(342, 136, 68, 40, A, 8) + r(342, 186, 56, 7, G, 3) + r(342, 199, 40, 7, G, 3)
    + r(342, 244, 68, 24, V, 12) + t(376, 260, "WhatsApp", 10, N, 800, "middle"))


P_["marca"] = svg(440, 320,
    t(28, 48, "Manual de marca", 16, B, 900) + r(318, 30, 94, 26, A, 13) + t(365, 48, "Versión 1.0", 11, N, 800, "middle")
    + r(28, 68, 190, 140, B, 12) + c(88, 150, 26, "#8B6FC0") + p("M74 104 h40 a26 26 0 0 1 26 26 v48 h-14 v-48 a12 12 0 0 0 -12 -12 h-40z", fill="#5B3E8E")
    + t(150, 140, "tu", 16, "#5B3E8E", 900) + t(150, 160, "marca", 16, "#5B3E8E", 900)
    + "".join(r(232 + i * 46, 68, 38, 64, col, 8) for i, col in enumerate(["#5B3E8E", "#8B6FC0", "#C9B8E6", "#F1ECE4"]))
    + t(232, 150, "Paleta de color", 11, G2, 700)
    + r(232, 160, 180, 48, N2, 10) + t(246, 196, "Aa", 30, B, 900) + t(298, 182, "Tipografía", 11, B, 800) + t(298, 198, "títulos y textos", 10, G2, 700)
    + r(28, 222, 120, 74, B, 10) + c(50, 244, 9, "#8B6FC0") + r(64, 238, 60, 7, "#5B3E8E", 3) + r(42, 266, 80, 5, G, 2) + r(42, 276, 60, 5, G, 2)
    + r(160, 222, 120, 74, "#5B3E8E", 10) + c(182, 244, 9, "#C9B8E6") + r(196, 238, 60, 7, B, 3) + r(174, 266, 80, 5, "#8B6FC0", 2)
    + r(292, 222, 120, 74, N2, 10) + t(352, 254, "Redes", 12, B, 800, "middle") + t(352, 272, "y papelería", 10, G2, 700, "middle"))

P_["ia"] = svg(440, 320,
    r(28, 26, 250, 270, "#0B141A", 16, f'stroke="{G}" stroke-width="2"') + r(28, 26, 250, 44, N3, 16) + r(28, 54, 250, 16, N3, 0)
    + logo_wa(54, 48, 11) + t(72, 45, "Clínica dental", 12, B, 900) + t(72, 60, "Agente IA en línea", 9, V, 700)
    + r(40, 84, 170, 34, "#202C33", 10) + t(50, 105, "¿Tienen cita el sábado?", 11, B, 700)
    + r(84, 126, 182, 50, "#005C4B", 10) + t(94, 146, "Claro, a las 10:00 o", 11, B, 700) + t(94, 162, "12:30. ¿Cuál te late?", 11, B, 700)
    + r(40, 184, 120, 30, "#202C33", 10) + p("M50 199 h4 M57 194 v10 M61 191 v16 M65 195 v8 M69 192 v14 M73 196 v6", stroke=G2, sw=2) + t(82, 203, "0:05", 10, G2, 700)
    + r(84, 222, 182, 50, "#005C4B", 10) + t(94, 242, "Listo, quedó tu cita", 11, B, 700) + t(94, 258, "el sábado 10:00 a. m.", 11, B, 700)
    + r(296, 40, 120, 116, N2, 14, f'stroke="{G}" stroke-width="2"') + t(310, 64, "Prospecto", 11, G2, 700)
    + r(310, 74, 92, 22, A, 11) + t(356, 89, "Intención alta", 10, N, 900, "middle")
    + r(310, 104, 92, 22, "#1E3A2B", 11) + t(356, 119, "Cita agendada", 10, V, 900, "middle")
    + t(310, 144, "Origen: anuncio", 10, G2, 700)
    + r(296, 170, 120, 126, N2, 14, f'stroke="{G}" stroke-width="2"') + t(310, 194, "Hoy respondió", 11, G2, 700)
    + t(310, 226, "24/7", 26, A, 900) + t(310, 250, "en segundos", 11, B, 700) + t(310, 270, "y avisó a tu equipo", 10, G2, 700))

# ---------- BANNER DE PORTADA (1200 x 420) ----------
BAN = svg(1200, 420,
    # anuncio
    r(40, 60, 300, 300, N2, 18, f'stroke="{G}" stroke-width="2"') + c(68, 90, 13, A) + t(90, 88, "Since México", 14, B, 800) + t(90, 104, "Patrocinado", 11, G2, 700)
    + r(56, 120, 268, 140, A, 12) + t(76, 172, "Más mensajes,", 26, N, 900) + t(76, 204, "no más likes.", 26, N, 900)
    + r(56, 276, 268, 10, G, 5) + r(56, 294, 180, 10, G, 5) + r(56, 318, 268, 30, V, 15) + t(190, 338, "Enviar mensaje", 13, N, 800, "middle")
    # flecha
    + p("M352 210 C400 210 400 100 446 100", stroke=A, sw=3, extra='stroke-dasharray="7 7"') + p("M438 92 l10 8 l-10 8", stroke=A, sw=3)
    # embudo: llega el lead, se califica, se descarta o pasa a venta
    + tel(452, 20, 266, 388, N2) + t(585, 62, "Embudo de ventas", 14, B, 900, "middle")
    + r(470, 76, 230, 48, B, 12) + logo_wa(492, 100, 11) + t(512, 96, "Lead nuevo", 12, N, 900) + t(512, 112, "Desde el anuncio de Meta", 10, G, 700)
    + p("M585 126 v14", stroke=A, sw=3) + p("M579 134 l6 7 l6 -7", stroke=A, sw=3)
    + r(470, 144, 230, 92, A, 12) + t(486, 164, "Se califica", 13, N, 900)
    + visto(488, 184, N, .7) + t(506, 188, "Ciudad y servicio", 11, N, 700)
    + visto(488, 204, N, .7) + t(506, 208, "Presupuesto", 11, N, 700)
    + visto(488, 224, N, .7) + t(506, 228, "Cuándo lo necesita", 11, N, 700)
    + p("M585 238 v8 M585 246 H520 v12 M585 246 H650 v12", stroke=G2, sw=2.5)
    + r(468, 260, 104, 54, N3, 10, 'stroke="#FF7A6B" stroke-width="2"') + t(520, 282, "Descartado", 11, "#FF7A6B", 900, "middle") + t(520, 300, "Fuera de zona", 10, G2, 700, "middle")
    + r(598, 260, 104, 54, N3, 10, f'stroke="{V}" stroke-width="2"') + t(650, 282, "Cotización", 11, V, 900, "middle") + t(650, 300, "Desde $5,900 MXN", 9, G2, 700, "middle")
    + p("M650 316 v14", stroke=A, sw=3) + p("M644 324 l6 7 l6 -7", stroke=A, sw=3)
    + r(470, 334, 230, 50, V, 12) + c(496, 359, 12, N) + visto(490, 359, V, .7) + t(516, 355, "Venta cerrada", 13, N, 900) + t(516, 372, "Se mide en el reporte", 10, N, 700)
    # reporte
    + r(760, 40, 400, 210, N2, 18, f'stroke="{G}" stroke-width="2"') + t(784, 76, "Reporte del mes", 17, B, 900) + r(1048, 58, 92, 26, A, 13) + t(1094, 76, "Diciembre", 11, N, 800, "middle")
    + "".join(r(790 + i * 46, 220 - hh, 30, hh, (A if i == 7 else G), 6) for i, hh in enumerate([40, 54, 50, 70, 82, 96, 110, 126]))
    # ficha Google
    + r(760, 270, 400, 110, B, 18) + c(806, 325, 26, A) + t(806, 333, "S", 22, N, 900, "middle")
    + t(846, 312, "Since | Agencia de marketing", 15, N, 800) + t(846, 336, "5,0", 14, N, 800) + estrellas(880, 331, 5, 14)
    + t(846, 358, "Opiniones en Google", 12, G, 700),
    fondo=False)

for k, v in G_.items():
    (OUT / f"grupo-{k}.svg").write_text(v, encoding="utf-8")
for k, v in P_.items():
    (OUT / f"pantalla-{k}.svg").write_text(v, encoding="utf-8")
(OUT / "banner-portada.svg").write_text(BAN, encoding="utf-8")
print(len(G_), "grupos,", len(P_), "pantallas y 1 banner en", OUT)
