import sys
sys.stdout.reconfigure(encoding='utf-8')
import math

# Replicate the JS calculation in Python for verification
# Input: MGP10, 5 layers, 35mm each, L=5m

E = 1100
E_90 = 110
G = 687.5
G_90 = 62.5
n = 5
t = 35
L = 5000  # mm
beff = 1000

print("=== SHEAR ANALOGY VERIFICATION ===")
total_t = n * t
neutral_axis = total_t / 2
print(f"Total thickness: {total_t} mm, Neutral axis: {neutral_axis} mm")

orientations = [0, 90, 0, 90, 0]
sum_EIi = 0

for i in range(n):
    ti = t
    # yi from bottom
    dist_from_bottom = sum(t for j in range(i+1, n)) + ti / 2
    yi = dist_from_bottom
    ai = abs(yi - neutral_axis)
    Ei = E if orientations[i] == 0 else 0

    Ii_self = beff * ti**3 / 12
    Ii_steiner = beff * ti * ai**2
    EIi = (Ii_self + Ii_steiner) * Ei

    print(f"Layer {i+1}: yi={yi}, ai={ai}, Ei={Ei}, Ii_self={Ii_self:.2f}, Ii_steiner={Ii_steiner:.2f}, EIi={EIi:.2f}")
    sum_EIi += EIi

print(f"\nEI_eff (Shear Analogy) = {sum_EIi:.2f}")
print(f"Excel value:             2122312500000.00")

print("\n=== GAMMA METHOD VERIFICATION ===")
# Effective layers: 0, 2, 4 (orientation 0)
t1, t2, t3, t4, t5 = t, t, t, t, t

# Gamma calculation
# g1: cross layer between layer 0 and layer 2 is layer 1
di_1 = beff / t2  # = 1000/35
Gr_1 = G_90       # cross layer is 90° so use G_90
g1 = 1 / (1 + (math.pi**2 * E * t1) / (di_1 * Gr_1 * L**2))

# g2 (middle): = 1
g2 = 1

# g3: cross layer between layer 2 and layer 4 is layer 3
di_3 = beff / t4
Gr_3 = G_90
g3 = 1 / (1 + (math.pi**2 * E * t5) / (di_3 * Gr_3 * L**2))

print(f"g1 = {g1}")
print(f"g2 = {g2}")
print(f"g3 = {g3}")
print(f"Excel g1: 0.9999914885256103")
print(f"Excel g3: 0.9998241725150491")

# ai calculation for 5 layers
dist_1_to_3 = t1/2 + t2 + t3/2
dist_3_to_5 = t3/2 + t4 + t5/2

numerator = g1 * E * beff * t1 * dist_1_to_3 - g3 * E * beff * t5 * dist_3_to_5
denominator = g1 * E * beff * t1 + g2 * E * beff * t3 + g3 * E * beff * t5
a2 = numerator / denominator

a1 = dist_1_to_3 - a2
a3 = dist_3_to_5 + a2

print(f"\na1 = {a1}")
print(f"a2 = {a2}")
print(f"a3 = {a3}")
print(f"Excel a1: 69.99609571984993")
print(f"Excel a2: 0.003904280150065157")
print(f"Excel a3: 70.00390428015007")

# EI_eff gamma
EI_eff = 0
for idx, (gi, ai_val, ti_val, Ei_val) in enumerate([(g1, a1, t1, E), (g2, a2, t3, E), (g3, a3, t5, E)]):
    Ii_self = beff * ti_val**3 / 12
    Ii_steiner = beff * ti_val * ai_val**2
    EIi = (Ii_self + gi * Ii_steiner) * Ei_val
    print(f"Eff Layer {idx+1}: gamma={gi:.10f}, ai={ai_val:.6f}, EIi={EIi:.2f}")
    EI_eff += EIi

print(f"\nEI_eff (Gamma) = {EI_eff:.2f}")
print(f"Excel value:     389055847694.8154")
