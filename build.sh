sudo xattr -r -c ./deps/ror && sudo xattr -r -c ./deps/rbxmk && sudo xattr -r -c ./deps/argon
chmod +x ./deps/ror && chmod +x ./deps/rbxmk && chmod +x ./deps/argon
ROR_ROBLOX_CONTENT=/Applications/Roblox.app/Contents/Resources/content cd . && rm -rf ./out && npm run build && argon build --xml --output ./out/prebuild.rbxlx && ./deps/rbxmk run --debug ./builder.luau
