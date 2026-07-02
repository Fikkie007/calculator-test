class CLTLayupType {
    constructor(grade, totalLayers, thicknessEachLayer, length) {
        this.grade = grade;                             // MaterialGrade instance
        this.totalLayers = totalLayers;                 // number of layers (3-9)
        this.thicknessEachLayer = thicknessEachLayer;   // mm
        this.length = length;                           // span length in meters
        this.layers = [];

        this._buildLayers();
    }

    _buildLayers() {
        for (let i = 0; i < this.totalLayers; i++) {
            const orientation = i % 2 === 0 ? 0 : 90;
            const layer = new CLTLayerType(this.thicknessEachLayer, orientation, this.grade);
            this.layers.push(layer);
        }
    }

    getLayers() {
        return this.layers;
    }

    getTotalThickness() {
        return this.totalLayers * this.thicknessEachLayer;
    }

    getNeutralAxis() {
        return this.getTotalThickness() / 2;
    }

    getLengthMM() {
        return this.length * 1000;
    }

    isSymmetric() {
        const n = this.layers.length;
        for (let i = 0; i < Math.floor(n / 2); i++) {
            const top = this.layers[i];
            const bottom = this.layers[n - 1 - i];
            if (top.thickness !== bottom.thickness || top.orientation !== bottom.orientation) {
                return false;
            }
        }
        return true;
    }
}
