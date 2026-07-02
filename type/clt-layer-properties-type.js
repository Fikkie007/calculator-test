class CLTLayerPropertiesType {
    constructor() {
        this.layerIndex = 0;
        this.thickness = 0;      // mm
        this.orientation = 0;    // degrees
        this.yi = 0;             // distance from bottom to layer centroid (mm)
        this.ai = 0;             // distance from layer centroid to neutral axis (mm)
        this.Ei = 0;             // MOE in XX direction (MPa)
        this.Gi = 0;             // Shear modulus (MPa)
        this.gammaI = null;      // gamma factor (Gamma Method only)
        this.EIi = 0;            // layer bending stiffness contribution (N-mm²/m)
    }
}
