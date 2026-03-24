import urllib.request
from PIL import Image
import sys

print("Downloading GIF...")
gif_url = "https://upload.wikimedia.org/wikipedia/commons/d/dd/Muybridge_race_horse_animated.gif"
urllib.request.urlretrieve(gif_url, "horse.gif")

print("Processing frames...")
gif = Image.open("horse.gif")
frames = []
try:
    while True:
        # Avoid the black background if possible, or just use RGBA
        frame = gif.copy().convert("RGBA")
        
        # Optional: Make black/white or keep original
        frames.append(frame)
        gif.seek(len(frames))
except EOFError:
    pass

if not frames:
    print("No frames found")
    sys.exit(1)

width, height = frames[0].size
sprite_sheet = Image.new("RGBA", (width * len(frames), height))
for i, frame in enumerate(frames):
    sprite_sheet.paste(frame, (i * width, 0))

sprite_sheet.save("horse_sprite.png")
print(f"Created sprite sheet with {len(frames)} frames. Dimensions: {width}x{height}")
