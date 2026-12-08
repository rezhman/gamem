import Signal from "@rbxts/signal";
import {
	Workspace,
	ReplicatedFirst,
	ReplicatedStorage,
	StarterPack,
	StarterGui,
	StarterPlayer,
	Players,
	TextChatService,
	VoiceChatService,
	RunService,
} from "@rbxts/services";

const WATCHED_SERVICES: Instance[] = [
	Workspace,
	ReplicatedFirst,
	ReplicatedStorage,
	StarterPack,
	StarterGui,
	StarterPlayer,
	Players,
	TextChatService,
	VoiceChatService,
];

const TRACKED_PROPERTIES = [
	"Name",
	"Parent",
	"Transparency",
	"CanCollide",
	"Anchored",
	"Size",
	"CFrame",
	"Position",
	"WalkSpeed",
	"JumpPower",
	"JumpHeight",
	"MaxHealth",
	"Value",
	"Enabled",
	"Visible",
];

export interface ChangeReport {
	instanceName: string;
	fullName: string;
	property: string;
	oldValue: unknown;
	newValue: unknown;
}

export class StateWatcher {
	public static readonly OnViolation = new Signal<(report: ChangeReport) => void>();

	private static memory = new Map<Instance, Map<string, unknown>>();
	private static connections = new Map<Instance, RBXScriptConnection[]>();
	private static isFrozen = false;
	private static isRecording = false;

	private static isPlayerCharacter(inst: Instance): boolean {
    for (const player of Players.GetPlayers()) {
      if (player.Character && (inst === player.Character || inst.IsDescendantOf(player.Character))) {
        return true;
      }
    }
    if (Workspace.CurrentCamera && (inst === Workspace.CurrentCamera || inst.IsDescendantOf(Workspace.CurrentCamera))) {
			return true;
		}
		return false;
	}

	private static getPropertySafe(inst: Instance, prop: string): [boolean, unknown] {
		const [ok, val] = pcall(() => (inst as unknown as Record<string, unknown>)[prop]);
		return [ok, val];
	}

	private static trackInstance(inst: Instance) {
		if (this.memory.has(inst) || this.isPlayerCharacter(inst)) return;

		const propsSnapshot = new Map<string, unknown>();
		for (const prop of TRACKED_PROPERTIES) {
			const [ok, val] = this.getPropertySafe(inst, prop);
			if (ok) {
				propsSnapshot.set(prop, val);
			}
		}
    this.memory.set(inst, propsSnapshot);

    const instConns: RBXScriptConnection[] = [];

		const changedSignal = inst.Changed as RBXScriptSignal<(prop: string) => void>;

		const changedConn = changedSignal.Connect((prop: string) => {
			if (this.isFrozen || !this.isRecording) return;
			if (this.isPlayerCharacter(inst)) return;

			const savedProps = this.memory.get(inst);
			if (!savedProps || !savedProps.has(prop)) return;

			const [ok, newVal] = this.getPropertySafe(inst, prop);
			if (!ok) return;

			const oldVal = savedProps.get(prop);
			if (oldVal !== newVal) {
				this.OnViolation.Fire({
					instanceName: inst.Name,
					fullName: inst.GetFullName(),
					property: prop,
					oldValue: oldVal,
					newValue: newVal,
				});
			}
		});
		instConns.push(changedConn);

		const destroyingConn = inst.Destroying.Connect(() => {
			if (!this.isFrozen && this.isRecording && !this.isPlayerCharacter(inst)) {
				this.OnViolation.Fire({
					instanceName: inst.Name,
					fullName: inst.GetFullName(),
					property: "Destroying",
					oldValue: "Exists",
					newValue: "Destroyed",
				});
			}
			this.untrackInstance(inst);
		});
		instConns.push(destroyingConn);

		this.connections.set(inst, instConns);
	}

	private static untrackInstance(inst: Instance) {
		this.memory.delete(inst);
		const conns = this.connections.get(inst);
		if (conns) {
			for (const conn of conns) conn.Disconnect();
			this.connections.delete(inst);
		}
	}

	public static record() {
		this.clear();
		this.isRecording = true;
		this.isFrozen = false;

		for (const service of WATCHED_SERVICES) {
			for (const inst of service.GetDescendants()) {
				this.trackInstance(inst);
			}

			const addedConn = service.DescendantAdded.Connect((inst) => {
				if (this.isPlayerCharacter(inst)) return;

				if (!this.isFrozen && this.isRecording) {
					this.OnViolation.Fire({
						instanceName: inst.Name,
						fullName: inst.GetFullName(),
						property: "DescendantAdded",
						oldValue: undefined,
						newValue: inst.ClassName,
					});
				} else if (this.isFrozen) {
					this.trackInstance(inst);
				}
			});

			const serviceConns = this.connections.get(service) ?? [];
			serviceConns.push(addedConn);
			this.connections.set(service, serviceConns);
		}
	}

	public static setFrozen(frozen: boolean) {
		this.isFrozen = frozen;

		if (!frozen && this.isRecording) {
			for (const [inst, savedProps] of this.memory) {
				if (this.isPlayerCharacter(inst)) {
					this.untrackInstance(inst);
					continue;
				}
				for (const [prop] of savedProps) {
					const [ok, val] = this.getPropertySafe(inst, prop);
					if (ok) savedProps.set(prop, val);
				}
			}
		}
	}

	public static clear() {
		this.isRecording = false;
		this.isFrozen = false;

		for (const [, conns] of this.connections) {
			for (const conn of conns) conn.Disconnect();
		}
		this.connections.clear();
		this.memory.clear();
	}
}
