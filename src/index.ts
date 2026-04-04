import { createApplication } from "./app";

async function main() {
  try {
    const app = createApplication();
    const PORT: number = 3000;
    app.listen(PORT, () => {
      console.log(`Http server is running on port ${PORT}`);
    });
  } catch (error) {
    console.log("Error starting http server");
    throw error;
  }
}
main();
