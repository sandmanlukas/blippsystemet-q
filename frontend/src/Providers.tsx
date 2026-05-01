import { Outlet } from "react-router";
import NavBar from "./components/NavBar";

const Providers = () => {
  return (
    <>
      <NavBar />
      <Outlet />
    </>
  );
};

export default Providers;