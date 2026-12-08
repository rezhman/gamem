declare namespace CanvasDraw {
	export interface Canvas {
		Resolution: Vector2;
		AutoRender: boolean;
		GridEnabled: boolean;

		DrawPixel(Point: Vector2, Colour: Color3): void;
		DrawLine(PointA: Vector2, PointB: Vector2, Colour: Color3, Thickness?: number): void;
		DrawTriangle(
			PointA: Vector2,
			PointB: Vector2,
			PointC: Vector2,
			Colour: Color3,
			Fill?: boolean,
		): void;
		DrawTexturedTriangle(
			PointA: Vector2,
			PointB: Vector2,
			PointC: Vector2,
			UVA: Vector2,
			UVB: Vector2,
			UVC: Vector2,
			ImageData: ImageData,
			Brightness?: number,
		): void;
		Clear(Colour?: Color3): void;
		Render(): void;
		Destroy(): void;
	}

	export interface ImageData {
		ImageResolution: Vector2;
		GetPixel(Point: Vector2): [Color3, number];
	}

	export function new(
		Frame: GuiObject,
		Resolution?: Vector2,
		CanvasColour?: Color3,
		BlurEnabled?: boolean,
	): Canvas;

	export function GetImageData(ImageId: string): ImageData;
}

export = CanvasDraw;
