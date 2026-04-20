declare module "*.geojson" {
  const value: {
    type: string;
    features: Record<string, unknown>[];
  };
  export default value;
}
