sudo xattr -r -c ./deps/ror && sudo xattr -r -c ./deps/rbxmk && sudo xattr -r -c ./deps/argon
chmod +x ./deps/ror && chmod +x ./deps/rbxmk && chmod +x ./deps/argon
brew install --cask roblox ffmpeg
ROR_ROBLOX_CONTENT=/Applications/Roblox.app/Contents/Resources/content cd . && rm -rf ./out && npm run build && argon build --xml --output ./out/prebuild.rbxlx && ./deps/rbxmk run --debug ./builder.luau && ./deps/ror video ./out/game.rbxlx --map ./out/game.rbxlx --orbit 360 --duration 4 --view front --out ./out/video
