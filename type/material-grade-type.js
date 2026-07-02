class MaterialGrade {
    constructor(name, E, E_90, G, G_90) {
        this.name = name;
        this.E = E;         // MOE major axis (MPa)
        this.E_90 = E_90;   // MOE minor axis (MPa)
        this.G = G;         // Shear modulus major (MPa)
        this.G_90 = G_90;   // Shear modulus minor / rolling shear (MPa)
    }
}

const GRADE_LIST = {
    MGP10: new MaterialGrade('MGP10', 1100, 110, 687.5, 62.5),
    MGP12: new MaterialGrade('MGP12', 1100, 110, 687.5, 62.5),
};
