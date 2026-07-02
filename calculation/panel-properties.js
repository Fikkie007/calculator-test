class PanelProperties {
    calculate(cltLayup) {
        throw new Error('Method calculate() must be implemented');
    }
}

class ShearAnalogyMethod extends PanelProperties {
    calculate(cltLayup) {
        const layers = cltLayup.getLayers();
        const n = layers.length;

        if (n < 3 || n > 9) {
            throw new Error('Shear Analogy hanya mendukung 3-9 layer');
        }
        if (!cltLayup.isSymmetric()) {
            throw new Error('Shear Analogy membutuhkan susunan layer simetris');
        }

        const beff = 1000;
        const totalThickness = cltLayup.getTotalThickness();
        const neutralAxis = cltLayup.getNeutralAxis();

        const result = new PanelPropertiesType();
        result.method = 'Shear Analogy';
        result.totalThickness = totalThickness;
        result.neutralAxis = neutralAxis;
        result.beff = beff;

        let sumEIi = 0;

        for (let i = 0; i < n; i++) {
            const layer = layers[i];
            const ti = layer.thickness;

            // yi = distance from bottom to layer centroid
            let distFromBottom = 0;
            for (let j = n - 1; j > i; j--) {
                distFromBottom += layers[j].thickness;
            }
            distFromBottom += ti / 2;
            const yi = distFromBottom;

            // ai = distance from layer centroid to neutral axis
            const ai = Math.abs(yi - neutralAxis);

            // Ei in XX direction
            const Ei = layer.getE();

            // Gi
            const Gi = layer.getG();

            // EIi = (beff*ti³/12 + beff*ti*ai²) * Ei
            const Ii_self = beff * Math.pow(ti, 3) / 12;
            const Ii_steiner = beff * ti * Math.pow(ai, 2);
            const EIi = (Ii_self + Ii_steiner) * Ei;

            const prop = new CLTLayerPropertiesType();
            prop.layerIndex = i + 1;
            prop.thickness = ti;
            prop.orientation = layer.orientation;
            prop.yi = yi;
            prop.ai = ai;
            prop.Ei = Ei;
            prop.Gi = Gi;
            prop.EIi = EIi;

            result.layerProperties.push(prop);
            sumEIi += EIi;
        }

        result.EI_eff = sumEIi;
        return result;
    }
}

class GammaMethod extends PanelProperties {
    calculate(cltLayup) {
        const layers = cltLayup.getLayers();
        const n = layers.length;

        if (n !== 3 && n !== 5) {
            throw new Error('Gamma Method hanya mendukung 3 atau 5 layer');
        }

        const beff = 1000;
        const totalThickness = cltLayup.getTotalThickness();
        const L = cltLayup.getLengthMM();

        const result = new PanelPropertiesType();
        result.method = 'Gamma';
        result.totalThickness = totalThickness;
        result.beff = beff;

        // Identify effective layers (orientation = 0°)
        const effLayers = [];
        for (let i = 0; i < n; i++) {
            if (layers[i].orientation === 0) {
                effLayers.push({ index: i, layer: layers[i] });
            }
        }

        // Calculate gamma for each effective layer
        const gammas = this._calculateGammas(layers, effLayers, beff, L);

        // Calculate ai (distances to neutral axis)
        const ais = this._calculateAis(layers, effLayers, gammas, beff, n);

        // Calculate EI_eff
        let sumEI = 0;
        const allLayerProps = [];

        for (let i = 0; i < n; i++) {
            const layer = layers[i];
            const ti = layer.thickness;
            const Ei = layer.getE();
            const Gi = layer.getG();

            const prop = new CLTLayerPropertiesType();
            prop.layerIndex = i + 1;
            prop.thickness = ti;
            prop.orientation = layer.orientation;
            prop.Ei = Ei;
            prop.Gi = Gi;

            const effIdx = effLayers.findIndex(e => e.index === i);
            if (effIdx !== -1) {
                const gamma = gammas[effIdx];
                const ai = ais[effIdx];
                const Ii_self = beff * Math.pow(ti, 3) / 12;
                const Ii_steiner = beff * ti * Math.pow(ai, 2);
                const EIi = (Ii_self + gamma * Ii_steiner) * Ei;

                prop.gammaI = gamma;
                prop.ai = ai;
                prop.EIi = EIi;
                sumEI += EIi;
            }

            allLayerProps.push(prop);
        }

        result.neutralAxis = totalThickness / 2;
        result.layerProperties = allLayerProps;
        result.EI_eff = sumEI;
        return result;
    }

    _calculateGammas(layers, effLayers, beff, L) {
        const gammas = [];

        for (let idx = 0; idx < effLayers.length; idx++) {
            const eff = effLayers[idx];
            const i = eff.index;
            const layer = eff.layer;
            const Ei = layer.getE();
            const ti = layer.thickness;

            if (idx === 0) {
                const crossLayer = layers[i + 1];
                const di = beff / crossLayer.thickness;
                const Gr = crossLayer.getG();
                const gamma = 1 / (1 + (Math.PI * Math.PI * Ei * ti) / (di * Gr * L * L));
                gammas.push(gamma);
            } else if (idx === effLayers.length - 1) {
                const crossLayer = layers[i - 1];
                const di = beff / crossLayer.thickness;
                const Gr = crossLayer.getG();
                const gamma = 1 / (1 + (Math.PI * Math.PI * Ei * ti) / (di * Gr * L * L));
                gammas.push(gamma);
            } else {
                gammas.push(1);
            }
        }

        return gammas;
    }

    _calculateAis(layers, effLayers, gammas, beff, n) {
        if (n === 3) {
            return this._calculateAis3Layer(layers, effLayers, gammas, beff);
        } else {
            return this._calculateAis5Layer(layers, effLayers, gammas, beff);
        }
    }

    _calculateAis3Layer(layers, effLayers, gammas, beff) {
        const t1 = layers[0].thickness;
        const t2 = layers[1].thickness;
        const t3 = layers[2].thickness;
        const E1 = layers[0].getE();
        const E3 = layers[2].getE();
        const g1 = gammas[0];
        const g2 = gammas[1];

        const dist_1_to_3 = t1 / 2 + t2 + t3 / 2;

        // a2 = distance from layer 3 centroid to NA
        const numerator = g1 * E1 * beff * t1 * dist_1_to_3;
        const denominator = g1 * E1 * beff * t1 + g2 * E3 * beff * t3;
        const a2 = numerator / denominator;

        // a1 = distance from layer 1 centroid to NA
        const a1 = dist_1_to_3 - a2;

        return [a1, a2];
    }

    _calculateAis5Layer(layers, effLayers, gammas, beff) {
        const t1 = layers[0].thickness;
        const t2 = layers[1].thickness;
        const t3 = layers[2].thickness;
        const t4 = layers[3].thickness;
        const t5 = layers[4].thickness;
        const E1 = layers[0].getE();
        const E3 = layers[2].getE();
        const E5 = layers[4].getE();
        const g1 = gammas[0];
        const g2 = gammas[1]; // = 1 (middle layer)
        const g3 = gammas[2];

        const dist_1_to_3 = t1 / 2 + t2 + t3 / 2;
        const dist_3_to_5 = t3 / 2 + t4 + t5 / 2;

        // a2 = offset of NA from layer 3 centroid
        const numerator = g1 * E1 * beff * t1 * dist_1_to_3 - g3 * E5 * beff * t5 * dist_3_to_5;
        const denominator = g1 * E1 * beff * t1 + g2 * E3 * beff * t3 + g3 * E5 * beff * t5;
        const a2 = numerator / denominator;

        // a1 = distance from layer 1 centroid to NA
        const a1 = dist_1_to_3 - a2;
        // a3 = distance from layer 5 centroid to NA
        const a3 = dist_3_to_5 + a2;

        return [a1, a2, a3];
    }
}
