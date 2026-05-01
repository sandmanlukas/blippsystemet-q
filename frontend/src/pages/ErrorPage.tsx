import { useRouteError } from "react-router";
import { Link } from "react-router";

export default function ErrorPage() {
    const error = useRouteError();

    console.log('error: ', error);
    return (
        <div id="error-page" className="my-auto">
            <h1>Oops!</h1>
            <p>Förlåt, något gick fel.</p>
            <Link className="text-inherit hover:text-gray-600" to="/">Tillbaka till startsidan</Link>
        </div>
    );
}
