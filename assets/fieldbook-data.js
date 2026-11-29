export const units = [
  {
    "id": 1,
    "title": "Introducing science",
    "missions": [
      {
        "id": "1.1",
        "section": "Learning about science",
        "title": "The missing observation",
        "evidence": "Two groups record different results for the same prediction. Each group kept its readings.",
        "prompt": "What should the class do before changing the explanation?",
        "kind": "choice",
        "items": [
          "Compare methods and repeat the observations",
          "Keep only the larger group's readings",
          "Choose the result closest to the prediction"
        ],
        "hint": "Think about what would let a third group check the result.",
        "reason": "Scientific explanations can change when repeatable evidence supports a different conclusion.",
        "printed": "4–6",
        "pdf": "4–6",
        "prior": "New unit"
      },
      {
        "id": "1.2",
        "section": "Practice of science",
        "title": "One change at a time",
        "evidence": "Trial~Ramp height~Surface;;A~10 cm~Card;;B~20 cm~Card;;C~20 cm~Felt",
        "prompt": "Which pair isolates the effect of ramp height on the same trolley's travel distance?",
        "kind": "choice",
        "items": [
          "A and B",
          "A and C",
          "B and C"
        ],
        "hint": "Find two trials with the same surface but different heights.",
        "reason": "A and B keep the surface fixed. Comparing A and C would change two variables.",
        "printed": "20–24",
        "pdf": "20–24",
        "prior": "New unit"
      },
      {
        "id": "1.3",
        "section": "Safety in the laboratory",
        "title": "Spot the unsafe choice",
        "evidence": "A class is about to start a practical. Three pupils suggest preparations.",
        "prompt": "Which suggestion should the teacher correct?",
        "kind": "choice",
        "items": [
          "Keep spare bags in the aisle",
          "Tie back long hair",
          "Put on the required eye protection"
        ],
        "hint": "Imagine everyone needs to leave the room quickly.",
        "reason": "Bags in the aisle create a trip hazard. Keeping walkways clear makes movement safer.",
        "printed": "28–33",
        "pdf": "28–33",
        "prior": "New unit"
      },
      {
        "id": "1.4",
        "section": "Laboratory apparatus and basic practical skills",
        "title": "The submerged stone",
        "evidence": "Cylinder reading~Volume;;Before the stone~37 mL;;Stone fully under water~52 mL",
        "prompt": "Enter the volume of the stone in cm³.",
        "kind": "number",
        "items": [
          "15"
        ],
        "hint": "Use the change in level. One millilitre equals one cubic centimetre.",
        "reason": "The stone displaces 52 − 37 = 15 mL of water, so its volume is 15 cm³.",
        "printed": "54–56",
        "pdf": "54–56",
        "prior": "New unit"
      }
    ]
  },
  {
    "id": 2,
    "title": "Water",
    "missions": [
      {
        "id": "2.1",
        "section": "Change in states of water",
        "title": "The melting plateau",
        "evidence": "The graph shows a sample of pure ice heated steadily at normal atmospheric pressure.",
        "prompt": "Tap the segment during which ice and liquid water are both present.",
        "kind": "graph",
        "items": [
          "graph:heat"
        ],
        "hint": "Look for a level section at the melting point of ice.",
        "reason": "On segment B the temperature stays at 0 °C while the ice melts. Energy is still entering the sample.",
        "printed": "84–88",
        "pdf": "6–10",
        "prior": "Phase changes and their names",
        "follow": {
          "prompt": "The heater stays on throughout segment B. Where does the transferred energy go?",
          "items": [
            "Into changing ice into liquid water",
            "Into raising the temperature above 0 °C during the plateau",
            "It stops entering the sample"
          ],
          "hint": "A steady thermometer reading does not imply zero energy transfer.",
          "reason": "During the plateau the energy changes the state of the sample. Its temperature stays constant until the ice has melted.",
          "kind": "choice"
        }
      },
      {
        "id": "2.2",
        "section": "Water cycle",
        "title": "Rain inside the model",
        "evidence": "Warm water sits in a sealed clear model. A cold lid has been fitted above it.",
        "prompt": "Starting at the water surface, tap the events in order to make a drop fall.",
        "kind": "order",
        "items": [
          "Water evaporates",
          "Water vapour cools at the lid",
          "Liquid droplets form",
          "Drops fall"
        ],
        "hint": "First track the invisible vapour, then track the liquid.",
        "reason": "The cold lid allows vapour to condense. A falling drop models precipitation.",
        "printed": "92–96",
        "pdf": "14–18",
        "prior": "Water cycle processes and evaporation",
        "follow": {
          "prompt": "What can you actually see on the cold lid?",
          "items": [
            "Liquid droplets",
            "Invisible water vapour itself",
            "A layer of boiling water"
          ],
          "hint": "Which state is visible as drops?",
          "reason": "Water vapour is invisible. The visible drops are liquid water formed by condensation.",
          "kind": "choice"
        }
      },
      {
        "id": "2.3",
        "section": "Dissolving",
        "title": "Crystal budget",
        "evidence": "Temperature~Maximum solute in 100 cm³ water;;20 °C~24 g;;40 °C~36 g",
        "prompt": "A saturated solution at 40 °C cools to 20 °C. At equilibrium, how many grams crystallize if no water is lost?",
        "kind": "number",
        "items": [
          "12"
        ],
        "hint": "Compare how much solute can stay dissolved at the two temperatures.",
        "reason": "Only 24 g can stay dissolved at 20 °C. The other 36 − 24 = 12 g crystallizes.",
        "printed": "107–114",
        "pdf": "29–36",
        "prior": "Dissolving rate and solubility",
        "follow": {
          "prompt": "At 40 °C, the saturated solution still touches extra solid solute. Stirring at the same temperature will do what to the equilibrium solubility?",
          "items": [
            "Leave it unchanged",
            "Double it",
            "Reduce it to zero"
          ],
          "hint": "Separate the rate of dissolving from the maximum that can dissolve.",
          "reason": "Stirring can speed the approach to equilibrium. It does not raise the equilibrium solubility at a fixed temperature.",
          "kind": "choice"
        }
      },
      {
        "id": "2.4",
        "section": "Water purification",
        "title": "The clear filtrate mystery",
        "evidence": "A sample contains sand and dissolved salt. After filtration, the liquid looks clear. A drop dries and leaves crystals.",
        "prompt": "What does the crystal residue show?",
        "kind": "choice",
        "items": [
          "Dissolved salt passed through the filter",
          "All impurities stayed on the filter",
          "Salt formed when light hit the liquid"
        ],
        "hint": "A clear solution can still contain substances you cannot see.",
        "reason": "Sand is trapped as residue. Dissolved salt travels with the water and remains after evaporation.",
        "printed": "122–130",
        "pdf": "44–52",
        "prior": "Purification methods and filtrate",
        "follow": {
          "prompt": "Which method would recover liquid water separately from a salt solution?",
          "items": [
            "Distillation",
            "Ordinary filtration again",
            "Sedimentation"
          ],
          "hint": "Which method collects water after a change of state?",
          "reason": "In distillation water evaporates and then condenses in another vessel. The non-volatile salt remains behind.",
          "kind": "choice"
        }
      },
      {
        "id": "2.5",
        "section": "Further treatment of drinking water",
        "title": "Treatment works dispatch",
        "evidence": "Cloudy source water has particles that can settle. Arrange these three stages of its treatment.",
        "prompt": "Tap the stages from earliest to latest.",
        "kind": "order",
        "items": [
          "Let suspended flocs settle",
          "Filter the remaining fine solids",
          "Disinfect the filtered water"
        ],
        "hint": "Remove suspended matter before the final disinfection stage.",
        "reason": "Sedimentation and filtration remove suspended matter. Disinfection then targets microorganisms.",
        "printed": "133–138",
        "pdf": "55–60",
        "prior": "Treatment methods and purposes",
        "follow": {
          "prompt": "A treatment works is comparing ozone and chlorine. Which cost comparison matches the textbook?",
          "items": [
            "Chlorine treatment is cheaper",
            "Ozone treatment is cheaper",
            "Neither involves a cost"
          ],
          "hint": "Look at the cost row of the treatment comparison.",
          "reason": "The textbook lists chlorine as cheaper and ozone as more expensive. Cost and disinfection performance are different criteria.",
          "kind": "choice"
        }
      },
      {
        "id": "2.6",
        "section": "Water conservation and pollution",
        "title": "The leaking tap audit",
        "evidence": "While all taps should be off, a water meter increases by 8 L every 20 minutes.",
        "prompt": "If the leak continues at that rate, how many litres are lost in one hour?",
        "kind": "number",
        "items": [
          "24"
        ],
        "hint": "How many 20-minute intervals fit into an hour?",
        "reason": "There are three intervals. Repairing the leak saves 3 × 8 = 24 L each hour.",
        "printed": "143–149",
        "pdf": "65–71",
        "prior": "Conservation and pollution",
        "follow": {
          "prompt": "A stream also receives untreated wastewater. Which action directly reduces this source of pollution?",
          "items": [
            "Treat the wastewater before discharge",
            "Fix the tap leak alone",
            "Widen the stream"
          ],
          "hint": "Saving water and removing wastewater contaminants address different problems.",
          "reason": "Wastewater treatment reduces the pollutants entering the stream. Repairing a leak conserves water.",
          "kind": "choice"
        }
      }
    ]
  },
  {
    "id": 3,
    "title": "Looking at living things",
    "missions": [
      {
        "id": "3.1",
        "section": "Living things",
        "title": "Is movement enough?",
        "evidence": "A toy rolls when pushed. A bean seedling bends towards a window and produces new leaves.",
        "prompt": "Which observation is evidence of a life process in the seedling?",
        "kind": "choice",
        "items": [
          "Growth and response to light",
          "Movement caused by an external push",
          "Having a measurable mass"
        ],
        "hint": "Look for a change controlled by the organism.",
        "reason": "New leaves show growth. Directional growth towards light is a response to a stimulus.",
        "printed": "165–168",
        "pdf": "3–6",
        "prior": "New unit"
      },
      {
        "id": "3.2",
        "section": "Grouping of living things",
        "title": "The dolphin's identity",
        "evidence": "A dolphin swims, breathes air with lungs and feeds milk to its young.",
        "prompt": "Which observation best distinguishes it from a fish?",
        "kind": "choice",
        "items": [
          "It feeds milk to its young",
          "It lives in water",
          "Its body is streamlined"
        ],
        "hint": "A habitat can contain animals from different groups.",
        "reason": "Producing milk is a defining mammalian feature. A water habitat alone cannot identify the group.",
        "printed": "176–180",
        "pdf": "14–18",
        "prior": "New unit"
      },
      {
        "id": "3.3",
        "section": "Identification key",
        "title": "Follow the leaf key",
        "evidence": "Step~Observation~Go to;;1~Edge smooth~Leaf P;;1~Edge toothed~Step 2;;2~One blade~Leaf Q;;2~Several leaflets~Leaf R",
        "prompt": "A specimen has a toothed edge and several leaflets. Which label fits?",
        "kind": "choice",
        "items": [
          "Leaf R",
          "Leaf P",
          "Leaf Q"
        ],
        "hint": "Start at step 1. Keep only the branch matching the edge.",
        "reason": "Toothed takes you to step 2. Several leaflets leads to R.",
        "printed": "192–195",
        "pdf": "30–33",
        "prior": "New unit"
      },
      {
        "id": "3.4",
        "section": "Biodiversity",
        "title": "A pond with fewer insects",
        "evidence": "Pond record~Before~After;;Aquatic insects~Many~Few;;Frogs that feed on insects~Many~Unknown",
        "prompt": "If other conditions stay similar, what is a reasonable prediction?",
        "kind": "choice",
        "items": [
          "The frogs may have less food available",
          "Every frog will immediately die",
          "The frogs will start making food by photosynthesis"
        ],
        "hint": "Trace the feeding link and avoid claiming certainty.",
        "reason": "Fewer insect prey can limit food for frogs. The data alone cannot specify exactly how many frogs will remain.",
        "printed": "197–205",
        "pdf": "35–43",
        "prior": "New unit"
      }
    ]
  },
  {
    "id": 4,
    "title": "Cells, human reproduction and heredity",
    "missions": [
      {
        "id": "4.1",
        "section": "Cells",
        "title": "Microscope multiplier",
        "evidence": "The eyepiece is marked ×10. The selected objective is marked ×20.",
        "prompt": "Enter the total magnification as a number.",
        "kind": "number",
        "items": [
          "200"
        ],
        "hint": "The objective and eyepiece magnify in succession.",
        "reason": "Multiply 10 by 20. The image is magnified 200 times.",
        "printed": "6–7",
        "pdf": "6–7",
        "prior": "New unit"
      },
      {
        "id": "4.2",
        "section": "From a single cell to a multicellular organism",
        "title": "Build a body system",
        "evidence": "Arrange these examples from the smallest level of organization to the largest.",
        "prompt": "Tap the four levels in order.",
        "kind": "order",
        "items": [
          "Cardiac muscle cell",
          "Cardiac muscle tissue",
          "Heart",
          "Circulatory system"
        ],
        "hint": "Similar cells work together before different tissues form an organ.",
        "reason": "Cells form tissues. Several tissues form the heart, an organ in the circulatory system.",
        "printed": "26–27",
        "pdf": "26–27",
        "prior": "New unit"
      },
      {
        "id": "4.3",
        "section": "Sex cells and reproductive systems",
        "title": "Count the chromosomes",
        "evidence": "A typical human body cell has 46 chromosomes. An egg and a sperm each contribute one set to a zygote.",
        "prompt": "How many chromosomes does one typical human egg contribute?",
        "kind": "number",
        "items": [
          "23"
        ],
        "hint": "The two sex cells together restore the usual body-cell number.",
        "reason": "Each sex cell normally contains 23 chromosomes. Their sets combine at fertilization.",
        "printed": "38–40",
        "pdf": "38–40",
        "prior": "New unit"
      },
      {
        "id": "4.4",
        "section": "Sexual maturity and birth of a new life",
        "title": "The first stages",
        "evidence": "Trace the usual early stages of human development after an egg is released.",
        "prompt": "Tap the events in order.",
        "kind": "order",
        "items": [
          "Fertilization in the oviduct",
          "Repeated cell divisions",
          "Implantation in the uterine lining"
        ],
        "hint": "Start with the fusion of the sex-cell nuclei.",
        "reason": "A zygote forms after fertilization, divides as it travels, and the developing embryo implants in the uterine lining.",
        "printed": "54–55",
        "pdf": "54–55",
        "prior": "New unit"
      },
      {
        "id": "4.5",
        "section": "Becoming parents",
        "title": "Before or after birth?",
        "evidence": "A family is making a timeline of prenatal monitoring and later care of their baby.",
        "prompt": "Which entry belongs in the prenatal part?",
        "kind": "choice",
        "items": [
          "An ultrasound scan to observe development",
          "Feeding the newborn",
          "Arranging care for the newborn at home"
        ],
        "hint": "Prenatal means before birth.",
        "reason": "An ultrasound scan can be used to observe development during pregnancy.",
        "printed": "61–63",
        "pdf": "61–63",
        "prior": "New unit"
      },
      {
        "id": "4.6",
        "section": "Heredity and variation",
        "title": "Same genes, different growth",
        "evidence": "Two genetically identical seedlings receive different amounts of light. After three weeks their heights differ.",
        "prompt": "What conclusion fits the evidence?",
        "kind": "choice",
        "items": [
          "Environment can influence an observable trait",
          "Their original genes must have been different",
          "All height differences are inherited"
        ],
        "hint": "Ask which condition was deliberately changed.",
        "reason": "Different light conditions can affect growth even when the genetic starting point is the same.",
        "printed": "68–74",
        "pdf": "68–74",
        "prior": "New unit"
      }
    ]
  },
  {
    "id": 5,
    "title": "Energy",
    "missions": [
      {
        "id": "5.1",
        "section": "Energy changes",
        "title": "Catch the falling beanbag",
        "evidence": "A beanbag is released from rest. Ignore air resistance during its fall.",
        "prompt": "Which change occurs as it falls?",
        "kind": "choice",
        "items": [
          "Gravitational potential energy decreases and kinetic energy increases",
          "Both energies increase",
          "Kinetic energy decreases while potential energy rises"
        ],
        "hint": "Follow both its height and its speed.",
        "reason": "As height decreases the beanbag loses gravitational potential energy. Its increasing speed corresponds to greater kinetic energy.",
        "printed": "101–103",
        "pdf": "11–13",
        "prior": "New unit"
      },
      {
        "id": "5.2",
        "section": "Heat transfer",
        "title": "Where did the heat travel?",
        "evidence": "A metal spoon and a wooden spoon sit in the same hot water. Their dry handles start at the same temperature. The metal handle warms faster.",
        "prompt": "Which process best explains heat reaching the metal handle?",
        "kind": "choice",
        "items": [
          "Conduction along the spoon",
          "Convection of the solid handle",
          "Evaporation through the handle"
        ],
        "hint": "Is material flowing along the spoon?",
        "reason": "Thermal energy travels along a solid without bulk movement. Metal conducts it more readily than wood.",
        "printed": "115–120",
        "pdf": "25–30",
        "prior": "New unit"
      },
      {
        "id": "5.3",
        "section": "Energy sources",
        "title": "Power after sunset",
        "evidence": "An isolated shelter has solar panels and needs lighting after dark. It has no connection to the grid.",
        "prompt": "Which feature lets daytime sunlight supply lighting at night?",
        "kind": "choice",
        "items": [
          "A rechargeable energy store",
          "Extra panels with no storage",
          "A taller lamp post"
        ],
        "hint": "Ask when energy is available and when it is needed.",
        "reason": "The panels convert sunlight into electrical energy during the day. A rechargeable battery stores energy for later.",
        "printed": "137–143",
        "pdf": "47–53",
        "prior": "New unit"
      }
    ]
  },
  {
    "id": 6,
    "title": "Matter as particles",
    "missions": [
      {
        "id": "6.1",
        "section": "Matter and particle theory",
        "title": "The jittering speck",
        "evidence": "Under magnification, a tiny smoke particle in still air changes direction irregularly.",
        "prompt": "Which invisible process accounts for the motion?",
        "kind": "choice",
        "items": [
          "Uneven collisions by moving air particles",
          "The smoke particle decides where to move",
          "All air particles travel in one direction"
        ],
        "hint": "The visible speck is much larger than an air particle.",
        "reason": "Random collisions from different sides are not exactly balanced at every instant.",
        "printed": "166–173",
        "pdf": "4–11",
        "prior": "New unit"
      },
      {
        "id": "6.2",
        "section": "Particle model",
        "title": "Inside the mystery sample",
        "evidence": "A sample keeps its volume but changes shape when transferred into a different container.",
        "prompt": "Which particle model fits?",
        "kind": "choice",
        "items": [
          "Particles close together and able to slide past one another",
          "Particles fixed on a rigid lattice",
          "Particles far apart filling all available space"
        ],
        "hint": "Connect fixed volume and changing shape to particle spacing and movement.",
        "reason": "Close spacing helps explain the fixed volume. Movement past neighbours lets a liquid flow.",
        "printed": "178–181",
        "pdf": "16–19",
        "prior": "New unit"
      },
      {
        "id": "6.3",
        "section": "Dissolving",
        "title": "The missing salt mass",
        "evidence": "In a closed container, 9 g of salt dissolves completely in 81 g of water. Ignore the container mass.",
        "prompt": "What is the mass of the resulting solution in grams?",
        "kind": "number",
        "items": [
          "90"
        ],
        "hint": "Track the salt particles even when they stop being visible.",
        "reason": "No matter entered or left. The solute and solvent together have mass 9 + 81 = 90 g.",
        "printed": "186–190",
        "pdf": "24–28",
        "prior": "New unit"
      },
      {
        "id": "6.4",
        "section": "Thermal expansion and contraction",
        "title": "The expanding rail",
        "evidence": "A metal rail becomes slightly longer on a hot day.",
        "prompt": "Which microscopic change describes this expansion?",
        "kind": "choice",
        "items": [
          "Average spacing between particles increases",
          "Each particle grows larger",
          "New particles appear inside the rail"
        ],
        "hint": "Separate the size of each particle from the distance between particles.",
        "reason": "Heating increases vibration and average separation. The rail expands while the particles retain their size.",
        "printed": "194–199",
        "pdf": "32–37",
        "prior": "New unit"
      },
      {
        "id": "6.5",
        "section": "Gas pressure",
        "title": "The pressure sensor",
        "evidence": "A sealed rigid container of air warms up. Its volume and the number of particles stay fixed.",
        "prompt": "What should its pressure sensor register?",
        "kind": "choice",
        "items": [
          "A higher pressure",
          "An unchanged pressure because the volume is fixed",
          "A lower pressure because particles shrink"
        ],
        "hint": "Think about collisions with the container walls.",
        "reason": "Warmer particles move faster on average and transfer more momentum to the walls per second.",
        "printed": "205–208",
        "pdf": "43–46",
        "prior": "New unit"
      },
      {
        "id": "6.6",
        "section": "Density",
        "title": "Density desk",
        "evidence": "Sample~Mass~Volume;;Stone A~72 g~24 cm³;;Stone B~90 g~45 cm³",
        "prompt": "Calculate the density of stone A in g/cm³.",
        "kind": "number",
        "items": [
          "3"
        ],
        "hint": "Use A's readings from the same row and divide mass by volume.",
        "reason": "Density = 72 g ÷ 24 cm³ = 3 g/cm³.",
        "printed": "217–220",
        "pdf": "55–58",
        "prior": "New unit"
      }
    ]
  },
  {
    "id": 7,
    "title": "Living things and air",
    "missions": [
      {
        "id": "7.1",
        "section": "Air",
        "title": "Air in a measuring jar",
        "evidence": "A jar holds 200 cm³ of dry air. Use 21% as the approximate proportion of oxygen by volume.",
        "prompt": "Estimate the oxygen volume in cm³.",
        "kind": "number",
        "items": [
          "42"
        ],
        "hint": "One hundred cubic centimetres contains about 21 cm³ of oxygen.",
        "reason": "0.21 × 200 = 42 cm³. Nitrogen makes up most of the remainder.",
        "printed": "2–4",
        "pdf": "2–4",
        "prior": "New unit"
      },
      {
        "id": "7.2",
        "section": "Photosynthesis",
        "title": "The covered leaf",
        "evidence": "Part of a destarched leaf was covered with opaque material, and the plant was placed in bright light. Afterwards only the exposed part turned blue-black in a starch test.",
        "prompt": "Which conclusion does this comparison support?",
        "kind": "choice",
        "items": [
          "Light was needed for starch to accumulate in this leaf",
          "The foil supplied starch to the leaf",
          "All uncovered leaves must contain starch at all times"
        ],
        "hint": "The covered and exposed areas are on the same leaf. Which condition differs?",
        "reason": "The exposed part received light and contained detectable starch. The covered part provided a comparison.",
        "printed": "23–26",
        "pdf": "23–26",
        "prior": "New unit"
      },
      {
        "id": "7.3",
        "section": "Respiration",
        "title": "A plant after dark",
        "evidence": "A seedling is kept in darkness for a short time. It has stored food and oxygen is available.",
        "prompt": "Which process can still release energy in its living cells?",
        "kind": "choice",
        "items": [
          "Aerobic respiration",
          "Photosynthesis",
          "Evaporation of water from leaves"
        ],
        "hint": "Think about the process that uses food without requiring light.",
        "reason": "Cells can use oxygen to release energy from food in darkness as well as in light.",
        "printed": "36–39",
        "pdf": "36–39",
        "prior": "New unit"
      },
      {
        "id": "7.4",
        "section": "Gas exchange in plants",
        "title": "Two chambers at night",
        "evidence": "Chamber~Oxygen at start~Oxygen at end;;Leaves in darkness~21.0%~20.5%;;Empty control~21.0%~21.0%",
        "prompt": "Which explanation fits the fall in oxygen in the chamber with leaves?",
        "kind": "choice",
        "items": [
          "The leaves used oxygen in respiration",
          "The leaves used oxygen for photosynthesis",
          "Darkness removed oxygen from both chambers"
        ],
        "hint": "Use the empty control to check what darkness alone did.",
        "reason": "In darkness photosynthesis stops, but respiration continues to consume oxygen.",
        "printed": "40–44",
        "pdf": "40–44",
        "prior": "New unit"
      },
      {
        "id": "7.5",
        "section": "Gas exchange in animals",
        "title": "Breath detective",
        "evidence": "Gas sample~Oxygen~Carbon dioxide;;A~21%~0.04%;;B~16%~4%",
        "prompt": "Which sample is more consistent with exhaled air?",
        "kind": "choice",
        "items": [
          "Sample B",
          "Sample A",
          "Both equally"
        ],
        "hint": "Compare both gases with the surrounding air.",
        "reason": "Exhaled air generally contains less oxygen and more carbon dioxide than inhaled air because of gas exchange.",
        "printed": "50–54",
        "pdf": "50–54",
        "prior": "New unit"
      },
      {
        "id": "7.6",
        "section": "Balance of oxygen and carbon dioxide in Nature",
        "title": "Carbon ledger",
        "evidence": "A woodland loses many trees. Imagine fuel burning and all other local processes initially continue at the same rates.",
        "prompt": "Which carbon dioxide removal process is reduced?",
        "kind": "choice",
        "items": [
          "Photosynthesis",
          "Respiration of animals",
          "Combustion of fuel"
        ],
        "hint": "Look for the process that draws carbon dioxide out of the air.",
        "reason": "Fewer photosynthesizing leaves can remove less carbon dioxide. Respiration and combustion release it.",
        "printed": "67–69",
        "pdf": "67–69",
        "prior": "New unit"
      },
      {
        "id": "7.7",
        "section": "Air quality",
        "title": "The roadside graph",
        "evidence": "Site~Fine particles, morning~Fine particles, afternoon;;Roadside~38~55;;Park~16~18",
        "prompt": "Both monitors use the same units. Which claim is supported by these readings?",
        "kind": "choice",
        "items": [
          "The roadside reading was higher at both times",
          "The data prove one vehicle caused all particles",
          "The park had no particles"
        ],
        "hint": "Compare each pair. Can two measurements identify the source?",
        "reason": "The table supports a comparison of concentrations. It does not identify a unique cause.",
        "printed": "76–79",
        "pdf": "76–79",
        "prior": "New unit"
      }
    ]
  },
  {
    "id": 8,
    "title": "Making use of electricity",
    "missions": [
      {
        "id": "8.1",
        "section": "Simple circuits",
        "title": "Find the open path",
        "evidence": "A cell, switch and working lamp form a single loop. The cell is good and the switch is open.",
        "prompt": "Which one change would allow current around the loop?",
        "kind": "choice",
        "items": [
          "Close the switch",
          "Add another gap in the wire",
          "Move the lamp to the other side of the open switch"
        ],
        "hint": "Trace a continuous path from one terminal back to the other.",
        "reason": "Closing the switch completes the conducting path through the lamp.",
        "printed": "90–93",
        "pdf": "2–5",
        "prior": "New unit"
      },
      {
        "id": "8.2",
        "section": "Current",
        "title": "Convert the meter",
        "evidence": "A small lamp draws 0.18 A. The recording sheet asks for milliamperes.",
        "prompt": "What number belongs in the mA column?",
        "kind": "number",
        "items": [
          "180"
        ],
        "hint": "One ampere equals 1000 milliamperes.",
        "reason": "0.18 × 1000 = 180 mA.",
        "printed": "104–108",
        "pdf": "16–20",
        "prior": "New unit"
      },
      {
        "id": "8.3",
        "section": "Voltage",
        "title": "Place the voltmeter",
        "evidence": "A diagram shows a lamp connected across a cell. A pupil wants the potential difference across the lamp.",
        "prompt": "Where should the two voltmeter leads go?",
        "kind": "choice",
        "items": [
          "One on each side of the lamp, in parallel",
          "Both on the same terminal",
          "In a break in the only current path"
        ],
        "hint": "Voltage compares two points.",
        "reason": "A voltmeter measures the potential difference between the two terminals of the component.",
        "printed": "117–120",
        "pdf": "29–32",
        "prior": "New unit"
      },
      {
        "id": "8.4",
        "section": "Resistance",
        "title": "The mystery resistor",
        "evidence": "Resistor~Supply voltage~Current;;P~3 V~0.12 A;;Q~3 V~0.30 A",
        "prompt": "Which resistor offers more resistance to the current?",
        "kind": "choice",
        "items": [
          "P",
          "Q",
          "Both equally"
        ],
        "hint": "The voltage is the same. Which resistor allows less current?",
        "reason": "At the same voltage, a larger resistance gives a smaller current. P allows only 0.12 A.",
        "printed": "127–131",
        "pdf": "39–43",
        "prior": "New unit"
      },
      {
        "id": "8.5",
        "section": "Electrical circuits",
        "title": "The divided voltage",
        "evidence": "A 6 V source supplies two lamps in series. One lamp has 2 V across it. Assume negligible voltage across the wires.",
        "prompt": "What is the potential difference across the other lamp in volts?",
        "kind": "number",
        "items": [
          "4"
        ],
        "hint": "The two voltage drops add to the supply voltage.",
        "reason": "The other lamp has 6 − 2 = 4 V across it. The current is the same through both lamps.",
        "printed": "141–148",
        "pdf": "53–60",
        "prior": "New unit"
      },
      {
        "id": "8.6",
        "section": "Household electricity",
        "title": "Read the protection report",
        "evidence": "A circuit report says the current became larger than the safe rating and the fuse opened the circuit.",
        "prompt": "What is the protective effect?",
        "kind": "choice",
        "items": [
          "Stopping the current reduces further heating of wires",
          "The fuse increases the permitted current",
          "The fuse supplies extra voltage"
        ],
        "hint": "Think about what happens to current when a path opens.",
        "reason": "An open fuse interrupts the current. This helps protect wiring from overheating.",
        "printed": "157–163",
        "pdf": "69–75",
        "prior": "New unit"
      },
      {
        "id": "8.7",
        "section": "Power and efficiency",
        "title": "The efficiency label",
        "evidence": "A model motor takes in 250 J of electrical energy and delivers 175 J as useful mechanical energy.",
        "prompt": "Enter its percentage efficiency.",
        "kind": "number",
        "items": [
          "70"
        ],
        "hint": "Divide useful output by total input, then multiply by 100.",
        "reason": "Efficiency = 175 ÷ 250 × 100% = 70%. The remaining energy is transferred in other forms.",
        "printed": "171–174",
        "pdf": "83–86",
        "prior": "New unit"
      }
    ]
  },
  {
    "id": 9,
    "title": "Common acids and alkalis",
    "missions": [
      {
        "id": "9.1",
        "section": "Common acids and alkalis",
        "title": "The kitchen chemist's notes",
        "evidence": "Two labels list vinegar and a soap solution. A student wants to classify them using their usual properties.",
        "prompt": "Which pairing is appropriate?",
        "kind": "choice",
        "items": [
          "Vinegar is acidic and soap solution is alkaline",
          "Both are neutral because they are household liquids",
          "Vinegar is alkaline and soap solution is acidic"
        ],
        "hint": "Vinegar contains ethanoic acid.",
        "reason": "Vinegar is acidic. A typical soap solution is alkaline. An indicator can test the classification.",
        "printed": "2–5",
        "pdf": "2–5",
        "prior": "New unit"
      },
      {
        "id": "9.2",
        "section": "Distinguishing acids and alkalis",
        "title": "Match the unknown",
        "evidence": "Sample~Red litmus~Blue litmus;;P~Stays red~Turns red;;Q~Turns blue~Stays blue",
        "prompt": "Which label belongs on Q?",
        "kind": "choice",
        "items": [
          "Alkaline",
          "Acidic",
          "Neutral"
        ],
        "hint": "Focus on the paper that actually changed colour.",
        "reason": "An alkali turns red litmus blue. Blue litmus remains blue.",
        "printed": "14–21",
        "pdf": "14–21",
        "prior": "New unit"
      },
      {
        "id": "9.3",
        "section": "Neutralization",
        "title": "Follow the pH",
        "evidence": "Reading~1~2~3;;pH~3~5~7",
        "prompt": "At room temperature, a suitable alkali is added gradually to a dilute acid. Which reading indicates neutrality?",
        "kind": "choice",
        "items": [
          "Reading 3",
          "Reading 1",
          "Reading 2"
        ],
        "hint": "A solution can be less acidic while still acidic.",
        "reason": "At around 25 °C, pH 7 is neutral. A rise from pH 3 to pH 5 alone does not reach neutrality.",
        "printed": "28–32",
        "pdf": "28–32",
        "prior": "New unit"
      },
      {
        "id": "9.4",
        "section": "Corrosive nature of acids",
        "title": "Clues in the stonework",
        "evidence": "A carbonate stone gives off a gas when it reacts with a dilute acid. The gas turns limewater milky.",
        "prompt": "Which gas does this evidence identify?",
        "kind": "choice",
        "items": [
          "Carbon dioxide",
          "Oxygen",
          "Hydrogen"
        ],
        "hint": "Use the gas test as well as the identity of the stone.",
        "reason": "A carbonate reacting with an acid releases carbon dioxide. It produces the characteristic milky appearance in limewater.",
        "printed": "50–53",
        "pdf": "50–53",
        "prior": "New unit"
      },
      {
        "id": "9.5",
        "section": "Acid rain",
        "title": "The rainfall log",
        "evidence": "Location~Rainwater pH;;Hill A~5.7;;Hill B~4.4;;Hill C~6.1",
        "prompt": "Using pH below 5.6 as the acid-rain criterion, which sample qualifies?",
        "kind": "choice",
        "items": [
          "Hill B",
          "Hill A",
          "Hill C"
        ],
        "hint": "Compare each value with 5.6 rather than 7.",
        "reason": "Only 4.4 is below 5.6. Some acidity occurs naturally in rainwater.",
        "printed": "56–61",
        "pdf": "56–61",
        "prior": "New unit"
      },
      {
        "id": "9.6",
        "section": "Potential hazards related to the use of acids and alkalis",
        "title": "Decode the warning",
        "evidence": "A cleaner carries a corrosive warning. A classmate says only acidic liquids can be corrosive.",
        "prompt": "Which correction is supported by the textbook?",
        "kind": "choice",
        "items": [
          "Concentrated alkalis can also be corrosive",
          "Alkalis are always safe on skin",
          "Colour tells us whether a liquid is corrosive"
        ],
        "hint": "The label describes an effect rather than a single chemical family.",
        "reason": "Both concentrated acids and concentrated alkalis can damage tissue. The warning applies to either.",
        "printed": "63–69",
        "pdf": "63–69",
        "prior": "New unit"
      }
    ]
  },
  {
    "id": 10,
    "title": "Sensing the environment",
    "missions": [
      {
        "id": "10.1",
        "section": "Senses and sense organs",
        "title": "Signal at the crossing",
        "evidence": "A walker hears a crossing signal change, then starts walking.",
        "prompt": "Which part of the event is the stimulus?",
        "kind": "choice",
        "items": [
          "The change in sound",
          "Starting to walk",
          "The movement of a leg muscle"
        ],
        "hint": "Pick the environmental change the sense organ detects.",
        "reason": "The sound change is the stimulus. Starting to walk is a response.",
        "printed": "78–80",
        "pdf": "2–4",
        "prior": "New unit"
      },
      {
        "id": "10.2",
        "section": "Sight",
        "title": "Follow the light signal",
        "evidence": "Light enters the eye and is focused onto the retina. Continue from there.",
        "prompt": "Tap the events from detection to perception.",
        "kind": "order",
        "items": [
          "Light-sensitive cells detect light",
          "Nerve impulses travel along the optic nerve",
          "The brain interprets the signals"
        ],
        "hint": "Start where light is detected inside the eye.",
        "reason": "The retina contains light-sensitive cells. Information travels along the optic nerve to the brain.",
        "printed": "88–89",
        "pdf": "12–13",
        "prior": "New unit"
      },
      {
        "id": "10.3",
        "section": "Hearing",
        "title": "Which note is higher?",
        "evidence": "Note~Vibrations per second;;P~220;;Q~440",
        "prompt": "The amplitudes are equal. Which note has the higher pitch?",
        "kind": "choice",
        "items": [
          "Q",
          "P",
          "Both have the same pitch"
        ],
        "hint": "Pitch depends on frequency, while amplitude affects loudness.",
        "reason": "Q has the higher frequency, 440 Hz, so it has a higher pitch.",
        "printed": "112–116",
        "pdf": "36–40",
        "prior": "New unit"
      },
      {
        "id": "10.4",
        "section": "Smell and taste",
        "title": "Flavour detective",
        "evidence": "Two samples have the same sweetness but different aromas. A pupil finds them harder to distinguish while the nose is blocked.",
        "prompt": "Which explanation fits?",
        "kind": "choice",
        "items": [
          "Smell contributes to the perception of flavour",
          "The tongue detects no sweetness at all when the nose is blocked",
          "The ears detect the aromas"
        ],
        "hint": "Separate basic taste from the combined experience of flavour.",
        "reason": "The tongue can detect sweetness. Smell supplies additional information that helps distinguish the samples.",
        "printed": "133–137",
        "pdf": "57–61",
        "prior": "New unit"
      },
      {
        "id": "10.5",
        "section": "Other senses",
        "title": "Two-point challenge",
        "evidence": "Skin region~Smallest separation detected as two points;;Fingertip~3 mm;;Forearm~22 mm",
        "prompt": "In these example results, which region is more sensitive to two nearby touches?",
        "kind": "choice",
        "items": [
          "Fingertip",
          "Forearm",
          "Both equally"
        ],
        "hint": "A smaller threshold means closer points can still be distinguished.",
        "reason": "The fingertip distinguishes two touches only 3 mm apart. The forearm requires wider separation.",
        "printed": "140–141",
        "pdf": "64–65",
        "prior": "New unit"
      },
      {
        "id": "10.6",
        "section": "Brain and our senses",
        "title": "The ruler drop",
        "evidence": "Trial~A~B~C;;Distance fallen before catch~10 cm~16 cm~22 cm",
        "prompt": "The same ruler was released from rest each time. Which trial shows the quickest response?",
        "kind": "choice",
        "items": [
          "Trial A",
          "Trial B",
          "Trial C"
        ],
        "hint": "A freely falling ruler travels farther when it falls for longer.",
        "reason": "The ruler travelled the shortest distance in A, so less time elapsed before it was caught.",
        "printed": "148–151",
        "pdf": "72–75",
        "prior": "New unit"
      }
    ]
  },
  {
    "id": 11,
    "title": "Force and motion",
    "missions": [
      {
        "id": "11.1",
        "section": "Motion",
        "title": "The platform pause",
        "evidence": "The graph records total distance travelled by a trolley over time.",
        "prompt": "Tap the segment when the trolley was at rest.",
        "kind": "graph",
        "items": [
          "graph:motion"
        ],
        "hint": "During a stop, time passes but distance travelled does not increase.",
        "reason": "On segment B time increases while total distance stays at 4 m. The speed is zero.",
        "printed": "171–174",
        "pdf": "5–8",
        "prior": "New unit"
      },
      {
        "id": "11.2",
        "section": "Effects of forces and ways to describe forces",
        "title": "The arrow scale",
        "evidence": "A force diagram uses 1 cm of arrow length for every 4 N. An arrow is 3.5 cm long.",
        "prompt": "What magnitude of force does the arrow represent in newtons?",
        "kind": "number",
        "items": [
          "14"
        ],
        "hint": "Use the diagram's scale to convert length to force.",
        "reason": "3.5 × 4 = 14 N. The arrowhead separately shows direction.",
        "printed": "185–187",
        "pdf": "19–21",
        "prior": "New unit"
      },
      {
        "id": "11.3",
        "section": "Balanced forces and free-body diagrams",
        "title": "Trolley tug",
        "evidence": "A trolley moves in a straight line at constant speed. The horizontal pulling force is 6 N to the right.",
        "prompt": "What other horizontal force balances it?",
        "kind": "choice",
        "items": [
          "6 N to the left",
          "6 N to the right",
          "No horizontal force"
        ],
        "hint": "Constant velocity means zero resultant force.",
        "reason": "A 6 N force to the left cancels the rightward pull. Balanced forces allow steady motion.",
        "printed": "191–196",
        "pdf": "25–30",
        "prior": "New unit"
      },
      {
        "id": "11.4",
        "section": "Gravity",
        "title": "The lunar luggage tag",
        "evidence": "A case moves from Earth to the Moon. The Moon's gravitational field is weaker.",
        "prompt": "Which pair of changes is correct?",
        "kind": "choice",
        "items": [
          "Mass stays the same and weight decreases",
          "Both mass and weight decrease",
          "Mass decreases and weight stays the same"
        ],
        "hint": "Separate amount of matter from gravitational force.",
        "reason": "The case contains the same matter. The weaker gravitational field exerts a smaller weight.",
        "printed": "203–206",
        "pdf": "37–40",
        "prior": "New unit"
      },
      {
        "id": "11.5",
        "section": "Friction and air resistance",
        "title": "Parachute fair test",
        "evidence": "Trial~Canopy area~Load;;A~400 cm²~20 g;;B~900 cm²~20 g;;C~900 cm²~40 g",
        "prompt": "Which pair tests the effect of canopy area while holding load constant?",
        "kind": "choice",
        "items": [
          "A and B",
          "B and C",
          "A and C"
        ],
        "hint": "Change only the area. Use the same material, shape and drop height.",
        "reason": "A and B differ in canopy area while carrying the same load. C changes the load as well when compared with A.",
        "printed": "211–221",
        "pdf": "45–55",
        "prior": "New unit"
      },
      {
        "id": "11.6",
        "section": "Action and reaction",
        "title": "The swimmer's partner force",
        "evidence": "A swimmer pushes water backwards with her hands.",
        "prompt": "Which force is the reaction partner?",
        "kind": "choice",
        "items": [
          "Water pushes the swimmer forwards",
          "Gravity pulls the swimmer down",
          "The pool floor supports the water"
        ],
        "hint": "Look for the same interaction acting on the other object.",
        "reason": "The swimmer acts on the water and the water acts on the swimmer. These equal and opposite forces act on different bodies.",
        "printed": "225–231",
        "pdf": "59–65",
        "prior": "New unit"
      },
      {
        "id": "11.7",
        "section": "Space flight",
        "title": "Life in orbit",
        "evidence": "An astronaut and a loose object float beside one another inside an orbiting spacecraft.",
        "prompt": "Which explanation best fits?",
        "kind": "choice",
        "items": [
          "Both are in free fall around Earth",
          "Earth exerts no gravity at this height",
          "The loose object has lost all its mass"
        ],
        "hint": "Gravity can be present even when no support force is felt.",
        "reason": "Gravity keeps the spacecraft and its contents falling around Earth together. Objects can appear weightless inside.",
        "printed": "235–237",
        "pdf": "69–71",
        "prior": "New unit"
      }
    ]
  }
];
