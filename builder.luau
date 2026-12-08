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

local function copyChild(srcContainer, dstContainer, childName, pathLabel)
	local item = srcContainer:FindFirstChild(childName)
	if item then
		local existing = dstContainer:FindFirstChild(childName)
		if existing then
			existing:Destroy()
		end

		local cloned = item:Clone()
		cloned.Parent = dstContainer
		print("Перенесено: " .. pathLabel .. "." .. childName)
	else
		print("Пропущено (не найдено в источнике): " .. pathLabel .. "." .. childName)
	end
end

local targets = {
	{ path = { "ServerScriptService" }, children = { "TS" } },
	{ path = { "ReplicatedStorage" }, children = { "TS", "rbxts_include" } },
	{ path = { "StarterPlayer", "StarterPlayerScripts" }, children = { "TS" } },
}

for _, target in ipairs(targets) do
	local pathLabel = table.concat(target.path, ".")
	local srcContainer = getByPath(sourcePlace, target.path)
	local dstContainer = getByPath(basePlace, target.path)

	if srcContainer and dstContainer then
		for _, childName in ipairs(target.children) do
			copyChild(srcContainer, dstContainer, childName, pathLabel)
		end
	else
		print("Предупреждение: не найден контейнер " .. pathLabel)
	end
end

fs.write("./out/game.rbxlx", basePlace, "rbxlx")
print("Готово! Файл сохранён в ./out/game.rbxlx")
