class PanelPropertiesType {
    constructor() {
        this.method = '';                // 'Shear Analogy' or 'Gamma'
        this.layerProperties = [];      // CLTLayerPropertiesType[]
        this.EI_eff = 0;                // Effective bending stiffness (N-mm²/m)
        this.totalThickness = 0;        // mm
        this.neutralAxis = 0;           // mm from bottom
        this.beff = 1000;               // effective width (mm/m)
    }
}
