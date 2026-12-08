local sourcePlace = fs.read("./out/prebuild.rbxlx", "rbxlx")
local basePlace = fs.read("./basic.rbxlx", "rbxlx")

local function getByPath(root, pathSegments)
	local current = root
	for _, name in ipairs(pathSegments) do
		if not current then
			return nil
		end
		current = current:FindFirstChild(name)
	end
	return current
end

local targets = {
	{ "ServerScriptService" },
	{ "ReplicatedStorage" },
	{ "StarterPlayer", "StarterPlayerScripts" },
}

for _, path in ipairs(targets) do
	local srcContainer = getByPath(sourcePlace, path)
	local dstContainer = getByPath(basePlace, path)

	if srcContainer and dstContainer then
		local tsFolder = srcContainer:FindFirstChild("TS")
		if tsFolder then

			local existing = dstContainer:FindFirstChild("TS")
			if existing then
				existing:Destroy()
			end

			local cloned = tsFolder:Clone()
			cloned.Parent = dstContainer
			print("Перенесено: " .. table.concat(path, ".") .. ".TS")
		else
			print("Пропущено (папка TS не найдена в источнике): " .. table.concat(path, "."))
		end
	else
		print("Предупреждение: не найден контейнер " .. table.concat(path, "."))
	end
end

fs.write("./out/game.rbxlx", basePlace, "rbxlx")
print("Готово! Файл сохранён в ./out/game.rbxlx")
