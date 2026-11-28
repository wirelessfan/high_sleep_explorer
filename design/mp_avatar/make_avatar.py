# 小程序头像生成：深蓝底 + 蓝色地球（左上高光）+ 细磁力线环 + 白/浅蓝粒子
# 参考：地球磁场风格，颜色简化为 深蓝底 / 蓝 / 白 三色系
import math
from PIL import Image, ImageDraw, ImageFilter, ImageChops

S = 1024
CX, CY, R = 700, 512, 285          # 地球圆心与半径
BG = (14, 21, 38)                  # 深蓝底 #0E1526
BLUE = (47, 107, 224)              # 地球主体 #2F6BE0
HI = (110, 165, 255)               # 高光
WHITE = (255, 255, 255)
LBLUE = (150, 195, 255)            # 浅蓝粒子

img = Image.new("RGBA", (S, S), BG + (255,))

# 1) 磁力线环（画在地球下层，被地球遮住穿过部分）
d = ImageDraw.Draw(img, "RGBA")
for r, alpha in ((380, 120), (470, 95), (560, 70)):
    d.ellipse([CX - r, CY - r, CX + r, CY + r], outline=WHITE + (alpha,), width=5)

# 2) 地球：底色 + 柔和高光，整体裁成圆
planet = Image.new("RGBA", (S, S), (0, 0, 0, 0))
pd = ImageDraw.Draw(planet)
pd.ellipse([CX - R, CY - R, CX + R, CY + R], fill=BLUE + (255,))
hl = Image.new("RGBA", (S, S), (0, 0, 0, 0))
hd = ImageDraw.Draw(hl)
hd.ellipse([CX - R * 0.92, CY - R * 0.95, CX + R * 0.30, CY + R * 0.15], fill=HI + (110,))
hl = hl.filter(ImageFilter.GaussianBlur(48))
planet.alpha_composite(hl)
mask = Image.new("L", (S, S), 0)
md = ImageDraw.Draw(mask)
md.ellipse([CX - R, CY - R, CX + R, CY + R], fill=255)
alpha = ImageChops.multiply(planet.getchannel("A"), mask)
planet.putalpha(alpha)
img.alpha_composite(planet)

# 3) 两极淡淡的白色辉光（磁场起点，替代参考图里的绿光）
glow = Image.new("RGBA", (S, S), (0, 0, 0, 0))
gd = ImageDraw.Draw(glow)
gd.ellipse([CX - 150, CY - R - 150, CX + 150, CY - R + 60], fill=(190, 215, 255, 34))
gd.ellipse([CX - 150, CY + R - 60, CX + 150, CY + R + 150], fill=(190, 215, 255, 34))
glow = glow.filter(ImageFilter.GaussianBlur(46))
img.alpha_composite(glow)

# 4) 粒子（放在磁力线上，偏左侧可见区域）
dots = [
    (CX - 380, CY, 13, WHITE),        # 内环正左
    (CX - 470 * math.cos(math.radians(35)), CY + 470 * math.sin(math.radians(35)), 11, LBLUE),
    (CX - 470 * math.cos(math.radians(65)), CY - 470 * math.sin(math.radians(65)), 12, WHITE),
    (CX - 560 * math.cos(math.radians(140)), CY + 560 * math.sin(math.radians(140)), 12, LBLUE),
    (CX - 560 * math.cos(math.radians(115)), CY - 560 * math.sin(math.radians(115)), 10, WHITE),
    (CX - 190, CY - 120, 9, WHITE),
    (CX - 260, CY + 90, 10, LBLUE),
]
for x, y, r, c in dots:
    d.ellipse([x - r, y - r, x + r, y + r], fill=c + (225,))

# 5) 输出：1024 超采样 → LANCZOS 缩到 512 / 144
out512 = img.convert("RGB").resize((512, 512), Image.LANCZOS)
out144 = img.convert("RGB").resize((144, 144), Image.LANCZOS)
out512.save(r"D:\bw\learning_highschool\design\mp_avatar\avatar-512.png")
out144.save(r"D:\bw\learning_highschool\design\mp_avatar\avatar-144.png")
print("saved: design/mp_avatar/avatar-512.png, avatar-144.png")
