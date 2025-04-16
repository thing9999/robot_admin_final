
import createModule from "./wez_slam.js";


//create function

createModule()
  .then((Module) => {
    console.log("Module loaded");
    try {
      const slam = new Module.WezSLAM();

      for (let smid = 0; smid < 3; smid++) {
        const dummySubmap = slam.GetDummySubmap(smid); // iterate over the submap
        console.log("Submap: ", dummySubmap);
  
        for (let i = 0; i < dummySubmap.size(); i++) {
          const point = dummySubmap.get(i);

          console.log(
            `Point ${i}: (${point.getX()}, ${point.getY()}, ${point.getZ()}) at ${smid}`
          );
        }
      }
    } catch (e) {
      console.error("Error calling GetDummySubmap: ", e);
    }
    console.log("Module loaded");
  })
  .catch((error) => {
    console.error("Error loading module: ", error);
  });