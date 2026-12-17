# Bouncy Rail Manufacturing Comparison

Nov 3, 2026 · @Natenate

Readable with the rest of the site: [manufacturing-comparison.html](manufacturing-comparison.html).

## Summary

The Coil Spring Rail is the cheapest and the fastest to get built: about $1,100–2,200 CAD and 1–2 weeks, because it needs no spring shop. It takes the most hands-on hours (≈ 33 h of cutting and welding) and has 4 moving joints that wear.

The Z-Spring 3-Part is the simplest to assemble and the lightest (77 kg, no moving joints), but all 3 springs are custom 5160 parts, so it costs $1,700–3,100 and waits 3–6 weeks on a spring shop.

The Parabolic Leaf Rail sits in between: one custom leaf, plain welded stands, $1,750–2,950 and 3–6 weeks.

**Recommendation:** build the Coil Spring Rail first as the prototype. It is cheap, tunable (swap springs or move them between 3 holes) and needs only a welder. Use what it teaches about feel to order the leaf or Z-Spring springs once, correctly.

## The three rails at a glance

All three are sized for the same rider (82 kg) and the same 4 kN design landing, so they store about the same energy and give about the same pop.

|  | Z-Spring 3-Part | Parabolic Leaf (Rev B) | Coil Spring |
| --- | --- | --- | --- |
| Spring | 5160 leaf + 2 C-legs | 1 custom 5160 parabolic leaf | 2 car rear coil springs on swing arms |
| Grind surface | 60 mm flat leaf | 80 mm flat leaf | Ø76 round tube |
| Rail top at rest | 52 cm, level | 61 cm, arched | 59 cm, level |
| Travel at 4 kN | ≈ 42 cm (30 leaf + 12 legs) | ≈ 38 cm | ≈ 34 cm |
| Energy stored | ≈ 840 J | ≈ 760 J | ≈ 780 J |
| Pop (estimate) | ≈ 37 cm | ≈ 37 cm | ≈ 37 cm |
| Footprint | 4.0 × 0.45 m | 3.34 × 1.2 m | 4.1 × 1.2 m |
| Mass | ≈ 77 kg | ≈ 118 kg | ≈ 130 kg |
| Free-standing | yes (T-feet) | yes (base sleds + tie) | yes (frame + outriggers) |

## Manufacturing price

The spring shop is the biggest single cost for the two steel-spring rails ($700–1,300); the Coil Spring Rail skips it and spends the money on frame steel and welding instead. All figures are CAD for one unit, estimates, not quotes.

| Cost item (CAD) | Z-Spring 3-Part | Parabolic Leaf (Rev B) | Coil Spring |
| --- | --- | --- | --- |
| Springs or spring steel | $350–550 (5160 bar + 8 mm plate) | $150–250 (5160 bar 80 × 20) | $40–240 (2 car coils, used to new) |
| Spring shop: taper, form, quench and temper, peen | $700–1,300 | $780–1,300 | none |
| Mild steel (plates, tubes, frame) | $40–70 | $240–380 | $350–550 |
| Cutting (waterjet, laser, plasma) | $250–400 | $70–130 | $80–150 |
| Machining (pivots, pins, housings) | none | none | $100–250 |
| Welding and fab labour (shop rate) | $150–360 | $200–400 | $250–500 |
| Hardware (bolts, PU, pads, stops) | $60–100 | $90–140 | $120–200 |
| Coating | $150–300 | $220–350 | $160–310 |
| **Make cost** | **$1,700–3,080** | **$1,750–2,950** | **$1,100–2,200** |
| Sell price (make cost × 1.4) | $2,380–4,310 | $2,450–4,130 | $1,540–3,080 |
| Batch of 10, per unit | ≈ 40–50 % less | ≈ 35–45 % less | ≈ 25–35 % less |

The batch saving is smallest for the Coil Spring Rail because most of its cost is welding hours, which do not shrink much with volume; the spring-shop setup on the other two is shared across the batch.

## Complexity

The Z-Spring has the fewest joints but the hardest parts to make; the Coil Spring has the easiest parts but the most joints. Score: 1 = easy, 5 = hard.

|  | Z-Spring 3-Part | Parabolic Leaf (Rev B) | Coil Spring |
| --- | --- | --- | --- |
| Part types | 8 | 8 | 8 |
| Pieces incl. fasteners | 27 | 37 | ≈ 45 |
| Custom spring-steel parts | 3 | 1 | 0 (2 bought) |
| Heat treatment | 3 parts: quench, temper, peen | 1 leaf in a camber fixture, peen, preset | none |
| Special processes | taper rolling; 180° hot bend at R250 | taper rolling or CNC; eye rolling | none |
| Weld joints | 0 | ≈ 25 (stands + frame) | ≈ 40 (frame, arms, rail ends) |
| Moving joints | 0 | 3 pivots | 4: 2 arm pivots, 2 rail pins (one slides in a slot) |
| Wear parts | 2 PU liners | 3 PU bushings, 8 pads | 4 PU pivot bushes, 2 bump stops, 8 pads |
| Tunable after building | no | no | yes: swap springs or move between 3 holes |
| Can you build it at home? | assembly only | stands + frame only | everything, with a welder and a drill press |
| **Making the parts** | **5** | **4** | **2** |
| **Assembling it** | **1** | **2** | **3** |
| **Keeping it running** | **1** | **2** | **3** |

## Time

The Coil Spring Rail needs the most of your hours (≈ 33 h, mostly welding) but can be finished in 1–2 weeks; the other two need fewer hours (21–26 h) but wait 3–6 weeks for the spring shop.

&#91;embedded content: Estimates for one unit, one builder with a MIG welder and drill press; spring-shop work counted in weeks, not your hours\]

“Spring prep” is your time on templates, the camber fixture and talking to the shop, not the shop's own work. Paying a fab shop to weld the Coil Spring frame cuts your hours to about 15 but adds roughly $500–900.

## Risks and maintenance

The steel-spring rails can crack if made wrong but need almost nothing once made; the Coil Spring Rail is forgiving to make but needs a seasonal check.

|  | Z-Spring 3-Part | Parabolic Leaf (Rev B) | Coil Spring |
| --- | --- | --- | --- |
| Biggest risk | bad heat treat or a hole drilled after hardening cracks a leg | leaf cracks near the ends from many end landings | pivot bushes wear, rail gets loose and noisy |
| Who controls the risk | the spring shop | the spring shop | you |
| If a spring part fails | re-order a custom part (3–6 wk) | re-order the leaf (3–6 wk) | swap a car coil the same day ($20–40) |
| Seasonal check | re-torque 8 bolts, look at the C-bends | grease 3 pivots, check shackle angle and camber | grease 4 pivots, check bushes, bump stops and spring seats |
| Wear parts per year (est.) | PU liners, $10 | 3 bushings, $30 | 4 bushes + 2 bump stops, $60–100 |
| Safety note | no stored preload | no stored preload | springs preloaded 780 N: never unbolt a top stop with the spring in |

## Assumptions

- One unit, built in Québec, prices in CAD as of November 2026. No quotes were requested; ranges are estimates to be replaced by real quotes.
- Design load: 82 kg rider, 4 kN landing (5× body weight). Pop figures are relative estimates at the same stored energy, not measurements.
- Shop labour at $90–110 per hour. Your own hours are not priced in the make cost; they are shown in the Time section.
- Spring-shop work (taper rolling, forming, quench and temper, shot peening) priced as one block per rail; it is the least certain number here.
- Car springs: $20–40 each used from a wrecker, $60–120 each new aftermarket.
- Sell price = make cost × 1.4, the 40 % margin used for the Flex Rail Studio pricing.
- Parabolic Leaf figures are for Rev B (free-standing base). All three designs are hand calculations: build one prototype and load-test it before public use.
