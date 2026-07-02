class CLTLayerType {
    constructor(thickness, orientation, materialGrade) {
        this.thickness = thickness;         // mm
        this.orientation = orientation;     // 0 or 90 (degrees)
        this.materialGrade = materialGrade; // MaterialGrade instance
    }

    getE() {
        return this.orientation === 0 ? this.materialGrade.E : 0;
    }

    getG() {
        return this.orientation === 0 ? this.materialGrade.G : this.materialGrade.G_90;
    }
}
