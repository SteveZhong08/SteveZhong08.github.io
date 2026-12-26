// Shown when a visitor selects a skill in the graph, tree or bars.
export const skillNotes: Record<string, string> = {
  CAD: "I use CAD to work out how parts connect, move and fit before I build them.",
  SOLIDWORKS:
    "I modeled the rescue robot’s track, the lamp’s press-fit shells and TiMED’s dispensing modules in SOLIDWORKS.",
  Onshape:
    "I used Onshape to design Team 5160’s adjustable launcher hood and passive climbing claw.",
  "Assembly modeling":
    "I positioned the drive, camera housing and leg mounts around the same moving track in the rescue robot assembly.",
  "Parametric modeling":
    "I used dimensions to control the shape of the lamp petals and the location of their attachment points.",
  "Engineering drawings":
    "I documented the rescue robot’s track in eight drawings, including the link geometry, shaft and sprocket.",
  "GD&T":
    "On the lamp drawings I specified flatness for the mounting face, parallelism relative to datum A and circularity for the shell.",
  "Fits and tolerances":
    "I adjusted the gap around TiMED’s rotating disk and used chamfers to guide the lamp shells together.",
  Fabrication:
    "I have made parts by FDM printing, laser cutting and waterjet cutting.",
  "FDM printing":
    "I printed the lamp’s 12 PLA pieces separately so I could choose the color and support placement for each part.",
  "Slicer setup":
    "I chose print orientations and support locations for the curved petals and thin shells of the lamp.",
  "Waterjet cutting":
    "I used waterjet cutting to fabricate parts for Team 5160.",
  "Laser cutting":
    "I used laser cutting to make parts for our competition robot.",
  Calipers:
    "I use calipers to check part dimensions and compare them with the dimensions in a drawing.",
  Prototyping:
    "I built two launcher concepts for Team 5160 and iterated on TiMED’s dispensing mechanism three times.",
  Mechanisms:
    "My designs include a passive climbing claw, a sprocket-driven track and a rotating disk that separates pills.",
  Statics:
    "I applied statics to the forces acting on the climbing claw as the robot put weight on the cage.",
  "Moment calculations":
    "I compared the moments about the claw pivot to understand which way the load would turn it.",
  "Material selection":
    "I compared cost and durability before choosing polycord to transfer game pieces on our robot.",
  Propulsion:
    "I’m learning how propellant pumps fit into a liquid rocket engine through the Yellow Jacket Space Program.",
  "Sprocket drives":
    "I designed two sprockets to drive the 124-link track on our rescue robot.",
  "Shafts and keys":
    "I used a keyed shaft to transmit torque from the track motor to both sprockets.",
  "Circuit wiring":
    "I have wired prototypes with microcontrollers and worked on the mechanical packaging around the electronics.",
  Arduino: "I have used Arduino boards for circuit prototyping.",
  ESP32:
    "In TiMED, the ESP32 controls the servo in the dispensing module that the app selects. My role focused on the mechanism.",
  Breadboarding:
    "Our TiMED prototype used a breadboard inside the base for temporary connections to the controller.",
  Programming:
    "I write Python for research and have taught students to write and debug their first programs.",
  Python:
    "I built a CT image classification pipeline and wrote sequence comparisons for the Carter Lab in Python.",
  MATLAB:
    "I practiced array operations, plotting and writing functions in MATLAB Onramp and Programming in MATLAB.",
  R: "I practiced preparing datasets and plotting results in Google’s Data Analysis with R Programming course.",
  Debugging:
    "I helped beginning Python students trace errors in their own projects and check their fixes.",
  PyMOL:
    "I used PyMOL to compare molecular structures alongside the Carter Lab’s sequence analysis.",
  Excel: "I use Excel to organize data and compare values in tables.",
  "Machine learning":
    "I compared classifiers for CT images and studied how feature selection changed predictions of pleural fluid culture results.",
  Classification:
    "I trained models to distinguish positive and negative cultures and compared classifiers for CT scan abnormalities.",
  "Model evaluation":
    "I compared ROC AUC, accuracy, precision, recall and F1 scores for five classifiers at the Akulian Lab.",
  "Feature selection":
    "I compared three subsets of the original 77 candidate variables. One subset contained five predictors.",
  "Missing data imputation":
    "I excluded variables with more than 25% missing values and used chained equations to fill the remaining gaps.",
  Testing:
    "I tested how mechanisms handled changes in game pieces, launch angle and capsule size.",
  "Design comparison":
    "I compared an adjustable hood with a wider launcher to weigh control of the shot angle against balls fired per cycle.",
  "Performance testing":
    "I compared exit velocity and throughput on the two Team 5160 launcher prototypes.",
  "Clearance checks":
    "I revised both leg adapters after finding interference in CAD and adjusted disk clearance on the printed dispenser.",
  CFD: "My CFD work so far covers geometry preparation and practice meshes for a pump flow study.",
  "STAR-CCM+":
    "I followed STAR-CCM+ tutorials to prepare pump geometry and generate meshes with the turbomachinery team.",
  Meshing:
    "I divided the pump’s flow region into cells in preparation for a flow simulation.",
  "Data analysis":
    "I compared model performance across sets of predictors and examined patterns in biological sequence data.",
  Statistics:
    "I estimated uncertainty in model performance with 95% confidence intervals.",
  Visualization:
    "I used PyMOL to examine molecular structures and practiced plotting datasets in MATLAB and R.",
  "Bootstrap resampling":
    "I used bootstrap samples to estimate confidence intervals for each classifier’s performance metrics.",
  Communication:
    "I explain design decisions through engineering drawings and reports, and I teach programming and math.",
  Mentoring:
    "I helped newer members of Team 5160 learn CAD, part fabrication and prototyping.",
  Teaching:
    "I taught introductory Python at Champion Education and used games to teach mental math at Cary Chinese School.",
  "Problem solving":
    "I helped math students try different solutions and check their own answers. In hardware, I used repeated fit tests to address jams.",
  "Technical writing":
    "I documented the lamp design in a report and wrote a paper comparing CT image classifiers.",
  "Team leadership":
    "I progressed from team member to subteam lead and then led Team 5160’s mechanical team. I also led mechanical design for TiMED.",
};
