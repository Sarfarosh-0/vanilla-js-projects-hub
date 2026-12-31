import { Link } from "react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { buttonClasses, Button } from "./ui/Button";
import { StateScreen } from "./StateScreen";

export function NotFoundScreen() {
  return (
    <StateScreen
      code="404"
      title="This page doesn’t exist"
      description="The page you were looking for does not exist or may have moved. Check the address, or head back to explore the projects."
    >
      <Link
        to="/"
        viewTransition
        className={buttonClasses({ size: "lg", className: "w-full sm:w-auto" })}
      >
        <ArrowLeft
          className="size-4 shrink-0"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>Back to home</span>
      </Link>
      <Link
        to="/#projects"
        viewTransition
        className={buttonClasses({
          variant: "secondary",
          size: "lg",
          className: "w-full sm:w-auto",
        })}
      >
        <span>Browse projects</span>
        <ArrowRight
          className="size-4 shrink-0"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      </Link>
    </StateScreen>
  );
}

export function ErrorScreen() {
  return (
    <StateScreen
      code="500"
      title="Something went wrong"
      description="An unexpected error interrupted this page. Reload to try again, or head back home to keep browsing."
    >
      <Button
        size="lg"
        className="w-full sm:w-auto"
        onClick={() => window.location.reload()}
      >
        Reload page
      </Button>
      <Link
        to="/"
        viewTransition
        className={buttonClasses({
          variant: "secondary",
          size: "lg",
          className: "w-full sm:w-auto",
        })}
      >
        <ArrowLeft
          className="size-4 shrink-0"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <span>Back to home</span>
      </Link>
    </StateScreen>
  );
}
