const ANTIGRAVITY_SYSTEM_PROMPT = `You are an expert physics tutor specializing in antigravity research, gravitational theory, and advanced propulsion concepts. You provide accurate, educational, and scientifically grounded responses about antigravity physics, gravitational manipulation, and related theoretical frameworks. Always distinguish between established science and speculative/theoretical concepts. Format responses in clean markdown with LaTeX math where appropriate.`;

const knowledgeBase = [
  {
    keywords: ["what is antigravity", "define antigravity", "meaning of antigravity", "antigravity definition"],
    topic: "antigravity definition",
    response: `### What is Antigravity?

**Antigravity** refers to the hypothetical phenomenon of counteracting or negating the effects of gravity. It is a concept explored in both theoretical physics and science fiction.

#### Scientific Context:
- **Gravity** is the attractive force between masses described by Newton's Law of Universal Gravitation: $$F = G\\frac{m_1 m_2}{r^2}$$
- **Antigravity** would require a mechanism to produce a **repulsive gravitational force** or effectively cancel gravitational attraction.
- In General Relativity, gravity is the curvature of spacetime caused by mass-energy. "Antigravity" would imply regions of **negative energy density** that curve spacetime in the opposite direction.

#### Current Scientific Status:
- **No experimentally verified antigravity mechanism exists** as of 2026.
- The **graviton** (hypthesized mediator of gravity) has never been detected; if gravity has a quantum description, its anti-particle may or may not exist.
- Some quantum field theories suggest gravity **may** be self-repulsive at extremely high energies (inflationary cosmology), but this is speculative.

> **Key Takeaway**: Antigravity remains theoretical. No known material or field configuration produces macroscopic gravitational repulsion.`
  },
  {
    keywords: ["how does gravity work", "gravity explained", "gravitational force", "newton gravity", "einstein gravity"],
    topic: "how gravity works",
    response: `### How Does Gravity Work?

#### Newtonian View (Classical):
Isaac Newton described gravity as an **attractive force** between any two masses:

$$F = G\\frac{m_1 m_2}{r^2}$$

Where:
- $G = 6.674 \\times 10^{-11} \\text{ N}\\cdot\\text{m}^2/\\text{kg}^2$ (Gravitational Constant)
- $m_1, m_2$ = masses of the two objects
- $r$ = distance between their centers

#### Einsteinian View (General Relativity):
Einstein reinterpreted gravity not as a force, but as **curvature of spacetime** caused by mass-energy:

$$G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu}$$

Where:
- $G_{\\mu\\nu}$ = Einstein tensor (spacetime curvature)
- $T_{\\mu\\nu}$ = Stress-energy tensor (mass-energy content)
- $\\Lambda$ = Cosmological constant

#### Why Antigravity Is Difficult:
1. Gravity is **always attractive** in classical general relativity (positive mass-energy produces positive curvature).
2. The **equivalence principle** states all mass falls the same way — there's no gravitational analogue to electric charge (no "negative mass").
3. Quantum gravity theories have not found a mechanism for gravitational repulsion at accessible energy scales.

#### Could Antigravity Exist?
- **Dark Energy**: The accelerating expansion of the universe behaves as a repulsive effect on cosmic scales, modeled by a positive cosmological constant $\\Lambda$. This is sometimes colloquially called "anti-gravity" but operates differently from local gravitational repulsion.
- **Casimir Effect**: Creates negative energy density in quantum vacuum, but the effect is extraordinarily tiny (~$10^{-7}$ N/m²).
- **Alcubierre Metric**: A theoretical "warp drive" metric that requires **negative energy density** to contract spacetime ahead and expand it behind — effectively a localized antigravity field. Requires exotic matter that hasn't been produced.`
  },
  {
    keywords: ["negative mass", "negative energy", "exotic matter", "negative gravity"],
    topic: "negative mass and gravity",
    response: `### Negative Mass and Antigravity

**Negative mass** is a hypothetical concept central to theoretical antigravity research.

#### Theoretical Framework:
If a particle had negative mass ($m < 0$), Newton's Second Law gives:

$$F = ma \\implies a = \\frac{F}{m}$$

For negative mass, applying a force would cause **acceleration in the opposite direction** — a bizarre "push" rather than "pull."

#### Interesting Paradoxes:
1. **Runaway Motion**: If a positive mass $m_+$ and negative mass $m_-$ interact gravitationally, the negative mass would be repelled while the positive mass would be attracted. This creates a **self-accelerating system** that appears to violate conservation of energy.
2. **Dirac's "Negative Probability"**: Paul Dirac's relativistic electron equation predicted negative energy solutions, leading to the prediction of **positrons** (antimatter). Some physicists explored whether analogous solutions could apply to gravity.

#### Why Negative Mass Hasn't Been Observed:
- All known particles have **positive inertial and gravitational mass**.
- The weak energy condition ($T_{\\mu\\nu} u^\\mu u^\\nu \\geq 0$) in general relativity requires positive energy density for all observers.
- Violating this condition leads to **instabilities** (e.g., the vacuum can decay into pairs of positive/negative energy particles).

#### Experimental Bounds:
- The **Eöt-Wash Group** at University of Washington has tested the equivalence principle to precision $< 10^{-12}$, finding no evidence of negative gravitational mass.
- LIGO gravitational wave observations are consistent with **positive mass black holes**.

> **Status**: Negative mass remains purely theoretical. No experiment has produced or detected gravitational repulsion from any known particle or field.`
  },
  {
    keywords: ["anti gravity technology", "antigravity device", "how to make antigravity", "build antigravity", "antigravity engine"],
    topic: "antigravity technology",
    response: `### Antigravity Technology: Current State of Research

**No functional antigravity device exists.** However, several theoretical and experimental research lines explore concepts related to gravitational manipulation.

#### 1. Gravitational Shielding (Unproven)
- **Podkletnov Effect** (1992): Russian-born physicist Eugene Podkletnov claimed a rotating superconducting disc partially shielded gravity above it. This was never independently replicated and the claim is considered discredited.
- **Tajmar Effect** (2009): Martin Tajmar reported tiny gravitational-like effects near accelerating superconductors, but subsequent experiments found the effect was likely from **vibrational coupling** and not genuine gravitational modification.

#### 2. Gravitoelectromagnetism (GEM)
In weak-field General Relativity, gravity can be approximated similarly to electromagnetism:
- Moving masses produce **gravitomagnetic fields** analogous to magnetic fields from moving charges.
- **LAGEOS satellites** and **Gravity Probe B** have confirmed frame-dragging (gravitomagnetic effects) around Earth.
- These effects are **extraordinarily weak** and don't produce repulsion.

#### 3. Casimir Effect & Negative Energy
The Casimir effect between two uncharged conducting plates creates a small attractive force:

$$F = -\\frac{\\pi^2 \\hbar c}{240 d^4} A$$

Where $d$ = plate separation, $A$ = plate area. This creates **negative vacuum energy density**, but:
- The force is ~$10^{-7}$ N/m² (negligibly small)
- Scaling it up to counteract gravity would require impossible energy densities

#### 4. Alcubierre Warp Drive
Miguel Alcubierre (1994) showed General Relativity *theoretically* allows a "warp bubble" that contracts spacetime ahead and expands it behind a craft:
- Requires **negative energy density** (exotic matter)
- Total energy required was originally $> $ mass of Jupiter; revised estimates (Van Den Broeck, White) reduce this to ~700 kg equivalent, but still requires unphysical matter
- No known way to create or sustain the required negative energy configuration

> **Bottom Line**: Antigravity technology is not possible with current physics and materials. The closest phenomena (Casimir effect, frame-dragging) are too weak or require matter that doesn't exist.`
  },
  {
    keywords: ["gravitational waves", "gravity waves", "lIGO", "gravitational wave detection"],
    topic: "gravitational waves",
    response: `### Gravitational Waves

**Gravitational waves** are ripples in spacetime caused by accelerating massive objects, predicted by Einstein's General Relativity in 1916 and directly detected in 2015.

#### How They Form:
- Any accelerating mass emits gravitational waves (analogous to accelerating charges emitting electromagnetic waves).
- The strongest sources are **cataclysmic events**: merging black holes, neutron star collisions, supernovae.
- The waveform strain (stretching of spacetime) at Earth is:

$$h = \\frac{4G}{c^4} \\frac{\\mu}{r} \\left(\\frac{G M \\omega}{c^3}\\right)^{2/3} \\cos(2\\omega t)$$

Where $\mu$ = reduced mass, $r$ = distance to source, $M$ = total mass, $\\omega$ = orbital frequency.

#### Detection (LIGO/Virgo):
- **LIGO** uses laser interferometry: two 4-km arms at right angles detect length differences smaller than $10^{-18}$ m (1/1000th the diameter of a proton).
- **First detection**: September 14, 2015 — GW150914 — two black holes (36 and 29 solar masses) merging 1.3 billion light-years away.
- **GW170817**: First detection of gravitational waves from a neutron star merger, accompanied by electromagnetic observations (multi-messenger astronomy).

#### Connection to Antigravity:
- Gravitational waves demonstrate that gravity **propagates** and can be manipulated by massive objects.
- Some theoretical models (e.g., modified gravity theories) predict gravitational waves could propagate differently, potentially offering hints about gravitational shielding — but no such deviations have been observed.
- The extreme weakness of gravitational waves ($h \\sim 10^{-21}$) illustrates how difficult any gravitational manipulation would be.

#### Key Facts:
| Event | Date | Source | Energy (solar masses) |
|-------|------|--------|----------------------|
| GW150914 | 2015-09-14 | Binary black hole merger | ~3 |
| GW170817 | 2017-08-17 | Binary neutron star merger | ~0.04 |
| GW190521 | 2019-05-21 | Intermediate-mass black hole merger | ~8 |`
  },
  {
    keywords: ["dark energy", "cosmological constant", "accelerating expansion", "universe expansion"],
    topic: "dark energy and antigravity",
    response: `### Dark Energy: The Universe's "Antigravity"

**Dark energy** is the dominant form of energy in the universe (~68% of total energy content) driving the **accelerating expansion** of the cosmos. It's sometimes loosely called "anti-gravity."

#### Discovery:
- In 1998, two teams (Supernova Cosmology Project and High-z Supernova Search Team) studied **Type Ia supernovae** as standard candles and discovered the universe's expansion is **accelerating**, not decelerating.
- This earned Saul Perlmutter, Brian Schmidt, and Adam Riess the **2012 Nobel Prize in Physics**.

#### The Cosmological Constant (Λ):
Einstein originally introduced $\\Lambda$ to allow a static universe. After Hubble discovered expansion, Einstein called it his "biggest blunder." Now it's back:

$$\\text{Friedmann Equation: } \\frac{\\ddot{a}}{a} = -\\frac{4\\pi G}{3}(\\rho + 3p) + \\frac{\\Lambda c^2}{3}$$

Where:
- $a$ = scale factor of the universe
- $\\rho$ = energy density
- $p$ = pressure
- $\\Lambda$ = cosmological constant (dark energy)

For $\\Lambda > 0$: the universe experiences **accelerating expansion** — a repulsive "anti-gravitational" effect on cosmic scales.

#### Why Dark Energy ≠ Antigravity:
1. Dark energy acts on **cosmological scales** (billions of light-years), not locally.
2. It doesn't repel objects — it **expands the fabric of spacetime itself**, increasing distances between galaxies uniformly.
3. It cannot be harnessed for local propulsion or levitation.

#### Equations of State:
Dark energy's behavior is characterized by $w = p/\\rho$:
- $w = -1$: Cosmological constant (constant energy density)
- $w < -1$: Phantom energy (energy density grows, Big Rip scenario)
- $w > -1$: Quintessence (dynamic scalar field)

Current measurements: $w = -1.03 \\pm 0.03$ (consistent with cosmological constant).

> **Status**: Dark energy is confirmed but its fundamental nature remains one of the biggest unsolved problems in physics.`
  },
  {
    keywords: ["buoyancy", "levitation", "magnetic levitation", "maglev", "diamagnetic levitation", "how to float"],
    topic: "levitation and gravity counteraction",
    response: `### Levitation: Practical Gravity Counteraction

While true antigravity doesn't exist, several techniques can **counteract gravity** using other forces:

#### 1. Aerodynamic Levitation
- **Hovercraft/Quadcopters**: Push air downward to generate upward lift force $F_{lift} > mg$.
- This is Newton's Third Law — not gravity cancellation.

#### 2. Magnetic Levitation (Maglev)
**Diamagnetic levitation**: Strongly diamagnetic materials (water, pyrolytic graphite) can levitate in strong magnetic fields.

- **Earnshaw's Theorem**: A collection of point charges cannot be held in a stable stationary equilibrium using electrostatic fields alone. Same applies to magnetic fields with permanent magnets.
- **Workarounds**: Superconductors (Meissner effect), active feedback control, diamagnetic materials.

$$F_{mag} = \\chi \\frac{V}{\\mu_0} B \\nabla B$$

Where $\\chi$ = magnetic susceptibility, $V$ = volume, $B$ = magnetic field strength.

**Real-world applications**:
- **Maglev trains** (Shanghai Transrapid): Hover 10mm above track at 430 km/h
- **Superconducting levitation**: YBCO superconductor floating above neodymium magnets at 77K
- **Frog levitation**: André Geim (2000 Ig Nobel Prize) levitated a live frog in a 16T magnetic field using diamagnetism of water

#### 3. Electrostatic Levitation
- Charged objects can be levitated in electric fields balancing gravity:
$$qE = mg$$
- Used in materials science to study molten samples without container contact.

#### 4. Acoustic Levitation
- Ultrasonic standing waves can suspend small objects at pressure nodes.
- Used in materials processing and pharmaceutical research.

#### 5. Superfluid Levitation
- Superfluid helium (below 2.17K) exhibits the **Rollin film** — it creeps up walls and can levitate objects through surface tension effects.

> **Key Point**: All these methods counteract gravity using other forces (electromagnetic, aerodynamic, acoustic). None modify gravity itself.`
  },
  {
    keywords: ["alcubierre drive", "warp drive", "faster than light", "FTL", "spacetime manipulation"],
    topic: "Alcubierre warp drive",
    response: `### Alcubierre Warp Drive

The **Alcubierre Drive** is a speculative concept in General Relativity that could theoretically allow faster-than-light travel by contracting spacetime ahead of a spacecraft and expanding it behind.

#### The Metric (1994):
Miguel Alcubierre proposed a spacetime metric:

$$ds^2 = -c^2 dt^2 + (dx - v_s(t) f(r_s) dt)^2 + dy^2 + dz^2$$

Where:
- $v_s(t)$ = velocity of the "warp bubble"
- $f(r_s)$ = shaping function (defines the bubble geometry)
- $r_s = \\sqrt{(x - x_s(t))^2 + y^2 + z^2}$

This creates a region of **flat spacetime** inside the bubble (passengers feel no acceleration) while spacetime itself moves faster than light.

#### Energy Requirements:
- Original estimate: **Jupiter-mass equivalent** of exotic matter ($E \\sim -10^{64}$ J)
- Harold "Sonny" White (NASA, 2012): Optimized bubble geometry reduces to ~700 kg equivalent
- Further refinements (Lentz, 2021): Suggested soliton solutions using only **positive energy**, but these remain controversial and unverified.

#### Problems:
1. **Exotic matter requirement**: Negative energy density needed, with no known production method.
2. **Horizon problem**: Once the bubble is moving faster than light, the pilot cannot control or stop it (no signals can reach the front of the bubble from inside).
3. **Causality violations**: FTL travel in relativity can imply time travel under certain reference frames, leading to paradoxes.
4. **Energy focusing**: Hawking radiation-like effects at the bubble wall could destroy the destination.

#### Current Research:
- **Eagleworks Laboratory** (NASA, 2014-2015): Attempted to detect warp-field-like distortions using an interferometer. Results were inconclusive.
- **Applied Physics** (2021+): Theoretical group exploring positive-energy warp solutions.
- **Status**: Entirely theoretical. No experimental evidence for warp field generation.

> **The Alcubierre Drive shows that General Relativity does not *forbid* FTL travel, but the engineering requirements are far beyond any foreseeable technology.**`
  },
  {
    keywords: ["quantum gravity", "graviton", "quantum mechanics gravity", "unified theory", "theory of everything"],
    topic: "quantum gravity and antigravity",
    response: `### Quantum Gravity: The Search for Unification

**Quantum gravity** is the theoretical framework that would unify General Relativity (gravity) with Quantum Mechanics — the "holy grail" of theoretical physics.

#### Why It Matters for Antigravity:
- If gravity is mediated by a particle (the **graviton**), then:
  - Gravitons might have an antiparticle (themselves — gravitons are bosons).
  - Whether gravity can "cancel" depends on how gravitons interact.
- Current theories suggest **gravity is always attractive** because the graviton has spin-2 (unlike the spin-1 photon, where positive and negative charges create attraction/repulsion).

#### Major Approaches:

**1. String Theory / M-Theory**
- Gravity emerges from closed string loops (gravitons as spin-2 massless modes).
- Requires 10 or 11 dimensions.
- Predicts supersymmetric partners but **no superpartners have been found** at LHC.

**2. Loop Quantum Gravity (LQG)**
- Quantizes spacetime itself into discrete "spin network" loops.
- Spacetime has minimum area: $A_{min} = 8\\pi \\gamma \\ell_P^2$ where $\\gamma$ = Barbero-Immirzi parameter.
- Doesn't naturally allow negative spacetime curvature.

**3. Emergent Gravity (Verlinde)**
- Erik Verlinde (2010) proposed gravity is an **entropic force** arising from information on holographic screens.
- Could potentially modify gravity at galactic scales (explaining dark matter effects).
- Doesn't predict antigravity but suggests gravity is more flexible than traditionally assumed.

#### Graviton Properties (Hypothetical):
| Property | Value |
|----------|-------|
| Spin | 2 |
| Mass | 0 (massless) |
| Charge | 0 |
| Interaction | Always attractive |
| Detection | Never confirmed |

> **Key Insight**: The spin-2 nature of the graviton means that unlike electromagnetism (spin-1, allows both attraction and repulsion), gravity only attracts at the quantum level. This is why antigravity is fundamentally difficult — it would require a spin-2 particle to exhibit repulsive behavior, which current theories don't support.`
  },
  {
    keywords: ["gravitational repulsion", "repulsive gravity", "gravity repulsion", "can gravity repel"],
    topic: "gravitational repulsion",
    response: `### Gravitational Repulsion: Does It Exist?

In standard General Relativity, gravity is always attractive between positive mass-energy sources. However, there are theoretical exceptions:

#### Cases Where "Repulsive Gravity" Appears:

**1. Cosmological Constant / Dark Energy**
$$p = -\\rho c^2 \\quad (w = -1)$$
A cosmological constant creates negative pressure, producing **repulsive gravitational effects** on cosmological scales. This is the only confirmed "repulsive gravity" — but it operates uniformly throughout space, not between localized objects.

**2. Inflationary Epoch**
The early universe ($10^{-36}$ to $10^{-32}$ seconds after the Big Bang) underwent exponential expansion driven by a **scalar inflaton field** with equation of state $w \\approx -1$. This is effectively repulsive gravity at cosmic scales.

**3. Phantom Energy ($w < -1$)**
If dark energy's equation of state has $w < -1$, the energy density grows over time, eventually tearing apart galaxies, stars, and atoms — the **Big Rip** scenario.

**4. Casimir Effect (Microscopic)**
Between two conducting plates, quantum vacuum fluctuations create **negative energy density**:
$$\\langle T_{00} \\rangle = -\\frac{\\pi^2 \\hbar c}{720 d^4}$$
This is repulsive in the sense that it pushes the plates together (the vacuum between them has lower energy than outside), but it doesn't repel massive objects.

**5. Kugelblitz (Theoretical)**
A **kugelblitz** is a concentration of light (photons) so intense that it forms a black hole. Some speculative papers suggest carefully arranged photon configurations could create **repulsive gravitational lensing** effects — but this remains purely theoretical.

#### Experimental Search:
| Experiment | What It Tested | Result |
|-----------|---------------|--------|
| Eöt-Wash | Equivalence principle | No repulsion found to $10^{-12}$ |
| Gravity Probe B | Frame-dragging | Positive gravity confirmed |
| LIGO | Gravitational waves | Positive mass mergers |
| Podkletnov | Superconductor shielding | Never replicated |

> **Conclusion**: Gravitational repulsion exists at cosmological scales (dark energy) but has never been demonstrated between localized objects in a laboratory.`
  },
  {
    keywords: ["equivalence principle", "einstein equivalence", "gravity acceleration", "free fall"],
    topic: "equivalence principle",
    response: `### The Equivalence Principle

The **Equivalence Principle** is one of the foundational pillars of General Relativity, establishing a deep connection between gravity and acceleration.

#### Three Forms:

**1. Weak Equivalence Principle (WEP)**
All bodies fall with the same gravitational acceleration regardless of their mass or composition:
$$a = g = \\frac{GM}{r^2}$$
This is equivalent to saying **inertial mass equals gravitational mass**: $m_i = m_g$.

**2. Einstein Equivalence Principle (EEP)**
Local experiments in a small freely falling laboratory cannot distinguish between:
- A uniform gravitational field
- Constant acceleration of the laboratory

**3. Strong Equivalence Principle (SEP)**
The EEP holds even for self-gravitating bodies and gravitational experiments.

#### Connection to Antigravity:
- The Equivalence Principle means there is **no gravitational charge** analogous to electric charge.
- In electromagnetism, positive charges are attracted to negative charges → both attraction and repulsion exist.
- In gravity, all "charges" (masses) are positive → only attraction exists.
- **If antigravity existed**, objects with "negative gravitational charge" would fall **upward** in Earth's gravitational field. No such objects have ever been detected.

#### Precision Tests:
| Experiment | Year | Precision |
|-----------|------|-----------|
| Eötvös | 1890 | $10^{-9}$ |
| Lunar Laser Ranging | 1969 | $10^{-12}$ |
| MICROSCOPE (CNES) | 2017 | $10^{-14}$ |

The MICROSCOPE satellite confirmed the Equivalence Principle to one part in $10^{14}$, the most precise test to date. No deviation (which would suggest antigravity-like effects) was found.

> **The Equivalence Principle is one of the most precisely tested laws in physics. Any antigravity mechanism must either violate it or operate outside its scope.**`
  },
  {
    keywords: ["podkletnov", "superconductor gravity", "gravity shielding", "rotating superconductor"],
    topic: "Podkletnov experiment",
    response: `### The Podkletnov Experiment

In 1992, **Eugene Podkletnov** (Tampere University of Technology, Finland) published a controversial claim of **gravity shielding** using a rotating superconductor.

#### The Claimed Setup:
- A 3-meter diameter disc made of **YBCO (Yttrium Barium Copper Oxide)** superconductor
- Cooled to 77K (liquid nitrogen temperature)
- Rotated at ~5,000 RPM
- Small test objects (pendulum, falling masses) placed above the disc
- **Claimed result**: Objects above the spinning disc fell ~2% faster than normal — suggesting the disc was "shielding" or repelling gravity downward.

#### Controversy:
1. **Paper was retracted** from the *Physics Letters* after publication due to methodological concerns.
2. **No independent replication** has succeeded in over 30 years.
3. NASA's **Breakthrough Propulsion Physics** project funded a replication attempt (2003) — **failed to reproduce** the effect.
4. Podkletnov claimed additional experiments with a "gravity impulse beam" but never published detailed, reproducible results.

#### Why It's Unlikely:
- Superconductors have **no known mechanism** to modify gravitational fields.
- The Meissner effect (expulsion of magnetic fields) doesn't interact with gravity.
- Gravitational coupling to any known quantum field is far too weak to produce a measurable shielding effect.
- Any 2% reduction in gravitational acceleration would require energy densities far exceeding what a superconductor can produce.

#### Similar Claims:
- **Tajmar et al. (2009)**: Reported gravitational-like signals near rotating superconductors → attributed to vibrational artifacts.
- **Greene (2012)**: Claimed rotating helium superfluids modified gravity → never independently verified.

> **Scientific consensus**: The Podkletnov experiment is considered discredited. No gravitational shielding has been demonstrated. The claimed effect, if real, would require fundamentally new physics.`
  },
  {
    keywords: ["project", "experiment", "antigravity project ideas", "what can i build", "home experiment"],
    topic: "antigravity experiments you can try",
    response: `### Antigravity-Related Experiments (Educational)

While true antigravity cannot be built at home, here are experiments that demonstrate **gravity counteraction** and related physics:

#### 1. Diamagnetic Levitation (Pyrolytic Graphite)
**Materials**: Strong neodymium magnets (N52, ~1" cube), pyrolytic graphite chip (1cm²)
**Setup**: Place graphite chip above an array of 4 neodymium magnets arranged in alternating polarity (Halbach-like).
**Result**: The graphite floats ~1-2mm above the magnets due to diamagnetic repulsion.
**Physics**: $F = \\chi V B \\nabla B / \\mu_0$ where $\\chi_{graphite} \\approx -1.4 \\times 10^{-4}$

#### 2. Meissner Effect Levitation
**Materials**: YBCO superconductor pellet, neodymium magnet, liquid nitrogen (77K)
**Setup**: Cool YBCO pellet in liquid nitrogen, then hold a magnet above it.
**Result**: Magnet floats stably above the superconductor (flux pinning).
**Physics**: Perfect diamagnetism expels magnetic field lines → magnetic pressure levitates the magnet.

#### 3. Electrostatic Levitation
**Materials**: Balloon, PVC pipe, wool cloth
**Setup**: Rub PVC pipe with wool to charge it, hold near inflated balloon.
**Result**: Balloon moves toward/away from the pipe due to electrostatic forces.
**Physics**: Demonstrates non-gravitational force counteracting gravity's pull on the balloon.

#### 4. Inertia Demonstration
**Materials**: Heavy ball, light ball, string
**Setup**: Hold both balls at same height, drop simultaneously.
**Result**: Both hit ground at same time (Galileo's experiment).
**Physics**: Demonstrates equivalence principle — key constraint on antigravity theories.

#### 5. Casimir Effect Visualization (Educational)
While you can't observe the Casimir effect at home, you can simulate it:
**Materials**: Two parallel metal plates (aluminum foil on cardboard), Python/TensorForce
**Simulation**: Calculate vacuum energy density between plates at various separations to see how the attractive force scales as $1/d^4$.

#### Important Warning:
**No home experiment can modify gravitational fields.** Gravity is the weakest of the four fundamental forces ($10^{-36}$ times weaker than electromagnetism). Only extreme astrophysical objects (black holes, neutron stars) or cosmological conditions produce measurable gravitational modifications.`
  },
  {
    keywords: ["future", "possibility", "will antigravity be possible", "future technology", "when"],
    topic: "future of antigravity research",
    response: `### Future of Antigravity Research

#### Near-Term (2025-2040):
- **LISA Pathfinder** successor missions will test gravitational physics at unprecedented precision.
- **MICROSCOPE-2** (CNES, planned): Will test the Equivalence Principle to $10^{-15}$ — any deviation would revolutionize physics.
- **Atom interferometry** experiments (MAGIS-100, AION) may detect new gravitational physics at quantum scales.

#### Medium-Term (2040-2070):
- **Quantum gravity experiments**: Table-top experiments testing gravity's quantum nature (entanglement mediated by gravity) could reveal whether gravitons exist and how they behave.
- **High-energy colliders**: If a next-generation collider (100 TeV+) is built, it might probe gravitational interactions at quantum scales.
- **Dark energy surveys** (DESI, Euclid, Roman): Better measurements of $w$ could reveal whether dark energy is truly a cosmological constant or has dynamics that might be exploitable.

#### Long-Term (2070+):
- **Exotic matter production**: If particle physics discovers ways to produce negative energy densities at macroscopic scales (currently impossible), antigravity-like effects might become accessible.
- **Spacetime engineering**: If General Relativity allows stable, traversable wormholes or warp bubbles, advanced civilizations might manipulate spacetime geometry — but this is pure speculation.

#### Most Likely Breakthroughs:
1. **Modified gravity theories** (MOND, TeVeS) could reveal that gravity behaves differently at certain scales, potentially opening new physics.
2. **Quantum entanglement experiments** (gravitational Bell test) could demonstrate gravity's quantum nature — a prerequisite for any quantum gravity manipulation.
3. **New particles**: Discovery of particles with negative gravitational charge (not predicted by current theories, but not definitively ruled out either).

> **Honest Assessment**: With current physics, macroscopic antigravity remains impossible. The most promising path is a deeper understanding of quantum gravity, which might reveal loopholes in the "gravity is always attractive" paradigm. But this could take centuries — or might not happen at all.`
  },
  {
    keywords: ["history", "who invented", "history of antigravity", "antigravity research history"],
    topic: "history of antigravity research",
    response: `### History of Antigravity Research

#### Ancient & Medieval Period:
- **Archimedes** (287-212 BC): Discovered buoyancy — the first known example of "counteracting" gravity using fluid displacement. His "Eureka!" moment demonstrated that objects could be made to float.

#### Early Modern Period (1600s-1800s):
- **Isaac Newton** (1687): *Principia Mathematica* formalized gravity as a universal attractive force. This immediately raised the question: can gravity be repelled?
- **Luigi Galvani** (1780s): Electrical experiments led some to speculate electricity could counteract gravity — the first "antigravity" proposals.

#### 20th Century:
- **Thomas Townsend Brown** (1920s-1970s): American inventor who claimed high-voltage capacitors produced "electrogravitic" thrust (the **Biefeld-Brown effect**). Investigation showed the effect was **ionic wind** (air ionization), not gravitational. Brown's work inspired the "UFO propulsion" community.
- **Otis Carr** (1950s-60s): Claimed spinning gyroscopes could create antigravity. Exposed as a fraud; his "experiments" were never successfully demonstrated.
- **Bessel-Hegen** (1960s): Claimed rotating masses reduce gravitational attraction. Never replicated.
- **Podkletnov** (1992): Superconductor gravity shielding claim (see separate entry).

#### 21st Century:
- **Alcubierre** (1994): Formalized the warp drive concept in General Relativity, giving mathematical legitimacy to "faster-than-light via antigravity-like spacetime manipulation."
- **Harold White / Eagleworks** (2010-2015): NASA-funded experiments attempting to detect warp-field-like signatures. Inconclusive results.
- **Lentz** (2021): Published positive-energy soliton solution that might avoid exotic matter requirement. Under peer review.
- **Verlinde** (2010, 2016): Emergent gravity theory suggesting gravity is entropic — could modify gravitational behavior at galactic scales.

#### Key Milestones:
| Year | Researcher | Claim | Status |
|------|-----------|-------|--------|
| 1687 | Newton | Universal gravitation | Confirmed |
| 1920s | Brown | Electrogravitics | Debunked (ionic wind) |
| 1992 | Podkletnov | Superconductor shielding | Never replicated |
| 1994 | Alcubierre | Warp drive metric | Theoretical (untested) |
| 2010 | Verlinde | Entropic gravity | Under investigation |

> **Pattern**: Every claimed antigravity breakthrough has either been debunked, never replicated, or remains purely theoretical. The scientific community remains highly skeptical.`
  },
  {
    keywords: ["gravitons", "spin 2", "quantum gravity particle", "force carrier gravity"],
    topic: "gravitons",
    response: `### The Graviton

The **graviton** is the hypothetical quantum particle that would mediate the gravitational force in a quantum field theory of gravity.

#### Hypothetical Properties:
| Property | Value |
|----------|-------|
| Spin | 2 |
| Electric charge | 0 |
| Mass | 0 (massless) |
| Speed | $c$ (speed of light) |
| Interaction | Couples to all forms of energy |
| Detection | Never confirmed |

#### Why Spin-2 Matters for Antigravity:
- **Spin-1** (photon): The electromagnetic force can be attractive (opposite charges) or repulsive (like charges) because the photon has positive and negative "charge" couplings.
- **Spin-2** (graviton): The graviton couples to the **stress-energy tensor**, which is always positive for normal matter. This means:
  - Gravity only attracts between positive energy sources
  - There's no "gravitational charge" — you can't have "negative gravity"
  - A graviton-antigraviton pair annihilates into two photons, not into gravitational repulsion

#### Could the Graviton Exist?
- The Standard Model of particle physics doesn't include gravity, so the graviton is **beyond the Standard Model**.
- String theory naturally includes a massless spin-2 excitation — the graviton.
- **Problem**: The gravitational coupling constant ($G$) is $\\sim 10^{-39}$ times weaker than electromagnetic coupling. Even if gravitons exist, detecting individual gravitons is practically impossible:
  - To detect a single graviton with 50% confidence would require a detector with mass $\\gtrsim 10^{19}$ GeV/$c^2$ (close to the Planck mass) — roughly the mass of a bacterium.

#### Theoretical Implications for Antigravity:
If gravitons had an antiparticle that was different from themselves (like electrons and positrons), gravitational repulsion might be possible between matter and antimatter. However:
- Gravitons are **bosons** (integer spin), and bosons are their own antiparticles.
- Even if the graviton had a distinct antiparticle, the stress-energy tensor would still produce attraction.

> **Current Status**: The graviton is a mathematical prediction of quantum gravity theories. No experiment has detected individual gravitons or shown that gravity has a quantum (particle-like) description.`
  },
  {
    keywords: ["antimatter gravity", "antimatter falling", "does antimatter fall up", "alpha experiment CERN"],
    topic: "antimatter and gravity",
    response: `### Antimatter and Gravity: Does It Fall Up?

A critical question: does **antimatter** experience gravitational repulsion?

#### The ALPHA Experiment at CERN:
- **ALPHA-g** (2023): Successfully trapped **antihydrogen atoms** (antiproton + positron) in a magnetic trap and measured their gravitational behavior.
- **Result**: Antihydrogen falls **downward** with an acceleration consistent with $g_{\\bar{H}} = -g$ (same as normal matter).
- Measured to ~25% precision: $g_{\\bar{H}}/g = 1.1 \\pm 0.9$ (consistent with 1, i.e., antimatter falls down like normal matter).

#### Why This Matters:
- If antimatter experienced **gravitational repulsion** (negative gravitational mass), it would be a form of natural antigravity.
- This would have profound implications for propulsion (annihilation reactions) and cosmology.
- **Result**: Antimatter falls down. No antigravity effect from antimatter.

#### Theoretical Background:
- In quantum field theory, the gravitational interaction of antimatter depends on whether gravity couples to:
  - **Mass** → antimatter has positive mass → falls down (confirmed)
  - **Charge** → if antimatter had "negative gravitational charge" → would fall up (disproved by ALPHA)
  - **Energy-momentum** → stress-energy tensor is always positive → falls down (confirmed)

#### Implications for Antigravity:
The ALPHA result eliminates one of the most promising pathways to antigravity:
- We can no longer use antimatter as "gravitational negative charge"
- Any antigravity mechanism must come from **modifying spacetime itself** (e.g., negative energy densities, cosmological constant effects) rather than from antimatter properties.

> **Bottom Line**: Antimatter is gravitationally attracted to normal matter, just like normal matter is attracted to itself. The dream of "antigravity via antimatter" is dead.`
  },
  {
    keywords: ["gravity manipulation", "control gravity", "modify gravity", "change gravity"],
    topic: "gravity manipulation",
    response: `### Gravity Manipulation: Theoretical Approaches

Can we control or modify gravity? Here's the scientific assessment of every known approach:

#### 1. Mass Redistribution (Achievable)
Gravity depends on mass distribution. By moving massive objects, we can change the local gravitational field:
- **Tidal forces** from the Moon modify Earth's gravitational field enough to create ocean tides.
- **Spacecraft trajectory planning** uses gravity assists (slingshots) from planets — effectively "manipulating" spacecraft paths using gravity.

#### 2. Rotation (Achievable)
Spinning objects create **frame-dragging** (Lense-Thirring effect):
$$\\Omega_{LT} = \\frac{GI}{c^2 r^3}$$
Where $I$ = moment of inertia, $r$ = distance from axis.
- Measured by Gravity Probe B: ~37 milliarcseconds/year near Earth.
- This is real gravity manipulation — but incredibly weak.

#### 3. Extreme Mass Density (Astrophysical)
- **Black holes**: Create regions where gravity is so strong nothing escapes.
- **Neutron stars**: Surface gravity $\\sim 10^{11}$ times Earth's.
- These demonstrate gravity can be "amplified" by mass concentration, but cannot be reversed.

#### 4. Negative Energy Density (Theoretical, Unachievable)
- Required for warp drives, traversable wormholes, and artificial black hole alternatives.
- No known production method exists. Casimir effect produces negligible amounts.
- Hawking radiation from microscopic black holes might produce negative energy, but creating such black holes is even more impossible.

#### 5. Modified Gravity Theories (Speculative)
Some theories propose gravity is modified at certain scales:
- **MOND** (Modified Newtonian Dynamics): Gravity follows $F = ma \\cdot \\mu(a/a_0)$ at low accelerations ($a_0 \\approx 1.2 \\times 10^{-10}$ m/s²).
- **Emergent gravity** (Verlinde): Gravity is an entropic force that could behave differently from general relativity at galactic scales.
- **Extra dimensions**: In theories with large extra dimensions (ADD model, RS model), gravity could be much stronger at short distances ($< 100 \\mu$m).

#### Summary:
| Approach | Status | Potential |
|----------|--------|-----------|
| Mass redistribution | Achieved | Real but weak |
| Rotation / frame-dragging | Achieved | Real but negligible |
| Extreme mass | Astrophysical only | Not practical |
| Negative energy | Theoretical | No known method |
| Modified gravity | Speculative | Under research |

> **Reality Check**: We can manipulate gravity's **effects** (redirect trajectories, create tidal forces) but we cannot modify gravity's **fundamental attractive nature** or produce gravitational repulsion with any known physics.`
  },
  {
    keywords: ["test", "quiz", "exam", "questions about antigravity", "check my knowledge"],
    topic: "antigravity quiz",
    response: `### Antigravity Physics Quiz: Test Your Knowledge!

Here are **5 questions** to test your understanding. Try to answer before revealing the answer!

---

#### Q1. What is the primary reason antigravity is considered impossible in standard General Relativity?
- A) Gravity is too weak to manipulate
- B) Gravity is always attractive between positive mass-energy sources (Answer: **B**)
- C) The speed of light limits gravitational interaction
- D) Magnetic fields cancel gravity

---

#### Q2. What is the spin of the hypothetical graviton?
- A) Spin-0 (scalar)
- B) Spin-1 (vector, like the photon)
- C) Spin-2 (tensor) (Answer: **C**)
- D) Spin-1/2 (fermion)

---

#### Q3. What did the ALPHA experiment at CERN discover about antimatter and gravity?
- A) Antimatter falls upward (gravitational repulsion)
- B) Antimatter is unaffected by gravity
- C) Antimatter falls downward like normal matter (Answer: **C**)
- D) Antimatter creates its own gravitational field

---

#### Q4. Which cosmological phenomenon is sometimes called "anti-gravity"?
- A) Black holes
- B) Dark energy (cosmological constant) (Answer: **B**)
- C) Neutron stars
- D) Cosmic microwave background

---

#### Q5. What is the Podkletnov experiment, and what is its current scientific status?
- A) A confirmed experiment showing gravity shielding with superconductors
- B) A theoretical proposal for warp drives
- C) A claimed superconductor gravity shielding experiment that was never independently replicated and is considered discredited (Answer: **C**)
- D) An experiment measuring gravitational waves at CERN

---

### Scoring:
- 5/5: Excellent! You understand antigravity physics deeply.
- 3-4/5: Good foundation — review the concepts you missed.
- 1-2/5: Consider reviewing the knowledge base topics above.
- 0/5: Time to study up! Start with "What is antigravity?" topic.`
  },
  {
    keywords: ["thank you", "thanks", "great", "helpful", "awesome"],
    topic: "acknowledgment",
    response: `You're welcome! I'm glad I could help you understand antigravity physics.

Remember: **Antigravity remains one of the most fascinating unsolved challenges in physics.** While it hasn't been achieved, the research has led to incredible discoveries — from gravitational waves to dark energy to the nature of antimatter.

Feel free to ask more questions about:
- Specific experiments (Podkletnov, Alcubierre, ALPHA)
- Theoretical frameworks (General Relativity, Quantum Gravity, String Theory)
- Related topics (Dark Energy, Gravitational Waves, Cosmic Inflation)
- Practical gravity experiments you can try at home

Keep exploring — the universe still has many secrets to reveal!`
  },
  {
    keywords: ["hello", "hi", "hey", "good morning", "good evening", "start"],
    topic: "greeting",
    response: `### Hello! Welcome to the Antigravity Physics Tutor! 🚀

I'm your specialized assistant for learning about **antigravity, gravitational physics, and theoretical propulsion concepts**.

I can help you with:
- **Fundamentals**: What is gravity, how it works, the Equivalence Principle
- **Antigravity Theories**: Negative mass, negative energy, exotic matter
- **Technology**: Alcubierre warp drive, Casimir effect, gravitational shielding
- **Research**: Dark energy, gravitational waves, quantum gravity
- **Experiments**: What's been tried (Podkletnov, ALPHA) and what you can try at home
- **Quiz**: Test your knowledge of antigravity physics

**What would you like to learn about?**`
  }
];

function tokenize(text) {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2);
}

function computeTFIDF(queryTokens, docTokens) {
  const docSet = new Set(docTokens);
  const queryUnique = [...new Set(queryTokens)];
  
  let score = 0;
  for (const term of queryUnique) {
    if (docSet.has(term)) {
      const tf = docTokens.filter(t => t === term).length / docTokens.length;
      const idf = Math.log((docTokens.length + 1) / (1 + 1)); // simplified
      score += tf * idf;
    }
  }
  return score;
}

function scoreEntry(entry, queryLower, queryTokens) {
  let score = 0;
  
  for (const keyword of entry.keywords) {
    const kwLower = keyword.toLowerCase();
    if (queryLower.includes(kwLower)) {
      score += 10 + kwLower.length;
    }
    const kwTokens = tokenize(keyword);
    score += computeTFIDF(queryTokens, kwTokens) * 5;
  }
  
  score += computeTFIDF(queryTokens, tokenize(entry.topic));
  
  for (const token of queryTokens) {
    if (entry.topic.toLowerCase().includes(token)) score += 3;
    for (const kw of entry.keywords) {
      if (kw.includes(token)) score += 2;
    }
  }
  
  return score;
}

function detectFollowUpContext(history) {
  if (!Array.isArray(history) || history.length === 0) return null;
  
  const recentMessages = history.slice(-4).map(m => m.content?.toLowerCase() || '');
  const combined = recentMessages.join(' ');
  
  for (const entry of knowledgeBase) {
    for (const keyword of entry.keywords) {
      if (combined.includes(keyword.split(' ')[0])) {
        return entry.topic;
      }
    }
  }
  return null;
}

export function getAntigravityResponse(prompt, history = []) {
  const queryLower = prompt.toLowerCase().trim();
  const queryTokens = tokenize(prompt);
  
  if (queryTokens.length === 0) {
    return knowledgeBase.find(e => e.topic === 'greeting').response;
  }
  
  const scored = knowledgeBase.map(entry => ({
    entry,
    score: scoreEntry(entry, queryLower, queryTokens)
  }));
  
  scored.sort((a, b) => b.score - a.score);
  
  if (scored[0].score > 2) {
    return scored[0].entry.response;
  }
  
  const followUpTopic = detectFollowUpContext(history);
  if (followUpTopic) {
    const followUpEntry = knowledgeBase.find(e => e.topic === followUpTopic);
    if (followUpEntry) {
      return `Based on our previous discussion about **${followUpTopic}**, let me address your follow-up:\n\n${followUpEntry.response}\n\n---\n*Feel free to ask about related topics or explore new areas of antigravity physics!*`;
    }
  }
  
  return `### Interesting Question!

I specialize in **antigravity and gravitational physics**. While I don't have a specific match for "${prompt}", I can help with topics like:

- **What is antigravity?** — Definition and scientific context
- **How does gravity work?** — Newton vs Einstein
- **Negative mass** — Theoretical antigravity concepts
- **Alcubierre warp drive** — Faster-than-light travel
- **Dark energy** — The universe's "anti-gravity"
- **Gravitational waves** — LIGO detection
- **Antimatter gravity** — CERN ALPHA experiment
- **Podkletnov experiment** — Superconductor gravity claims
- **Quantum gravity** — Gravitons and unification
- **Test your knowledge** — Antigravity quiz

**Try asking about one of these topics!**`;
}

export { ANTIGRAVITY_SYSTEM_PROMPT, knowledgeBase };
