# Docker

From the project root, configure the Vite build variables in the environment (or a `.env` file) and run:

```sh
docker compose up --build
```

This starts both frontend and backend. The backend loads its environment from `QuantifyDesk_BE/.env` and is published on port `7001` by default; set `BACKEND_PORT` to change the host port. The frontend is served on port `8080` by default; set `FRONTEND_PORT` to change the host port. `VITE_API_BASE_URL` must be reachable by the user's browser and defaults to `http://172.16.20.61:7001`. Vite variables are embedded at build time, so rebuild after changing them. The Node `serve` process handles client-side routes without an nginx configuration.

# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Babel](https://babeljs.io/) (or [oxc](https://oxc.rs) when used in [rolldown-vite](https://vite.dev/guide/rolldown)) for Fast Refresh
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/) for Fast Refresh

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.


<!-- // frontend file path  -->
 const fnCopyDxf = async () => {

    const lazerUser = JSON.parse(localStorage.getItem("LazerUser"));
    let customerDrawingsPath;
    if (lazerUser && lazerUser.setupDetails) {
      // Find the object where SetUpPara is "CustomerDrawings"
      const customerDrawingsObj = lazerUser.setupDetails.find(
        detail => detail.SetUpPara === "CustomerDrawings"
      );

      // Get the SetUpValue
      customerDrawingsPath = customerDrawingsObj ? customerDrawingsObj.SetUpValue : null;

    } else {
    }

    let custcd = OrderData.Cust_Code;
    // let custpath = process.env.REACT_APP_SERVER_CUST_PATH;
    let custpath = customerDrawingsPath;
    let orderno = OrderData.Order_No;
    let srcfolder = custpath + "\\" + custcd + "\\DXF\\";
    let destfolder =
      process.env.REACT_APP_SERVER_FILES + "\\" + orderno + "\\DXF\\";


    let dwgelement = [];

    // Filter data where Dwg equals 0
    const zerodwgdata = OrdrDetailsData.filter((data) => data.Dwg === 0);

    // Extract only the DwgName from filtered data
    dwgelement = zerodwgdata.map((data) => data.DwgName);


    await postRequest(
      endpoints.orderCopyDxf,
      { srcfolder, destfolder, orderdwg: dwgelement }, // custdwgname },
      (copydata) => {
        if (copydata.status === "success") {
          alert("Files Copied Sucessfully..");
        }
      }
    );

  };






  <!-- // vvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvv -->

  const lazerUser = JSON.parse(localStorage.getItem("LazerUser"));
    let customerDrawingsPath;
    if (lazerUser && lazerUser.setupDetails) {
      // Find the object where SetUpPara is "CustomerDrawings"
      const customerDrawingsObj = lazerUser.setupDetails.find(
        // detail => detail.SetUpPara === "CustomerDrawings"
        detail => detail.SetUpPara === "WorkOrder"
      );

      // Get the SetUpValue
      customerDrawingsPath = customerDrawingsObj ? customerDrawingsObj.SetUpValue : null;
      console.log("customerDrawingsPath",customerDrawingsPath);
      // C:\Magod\Jigani\Wo
    }
