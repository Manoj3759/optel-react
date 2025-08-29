import React, { useState } from "react";
import { trace, context, propagation } from "@opentelemetry/api";

function App() {
  const [result, setResult] = useState(null);

  const rollDice = async () => {
    const tracer = trace.getTracer("frontend-tracer");
    const span = tracer.startSpan("rollDice-button-click");

    await context.with(trace.setSpan(context.active(), span), async () => {
      try {
        const headers = new Headers();
        propagation.inject(context.active(), headers);

        const response = await fetch("http://localhost:8080/rolldice", {
          method: "GET",
          headers,
        });

        if (!response.ok) {
          throw new Error(`API failed with status ${response.status}`);
        }

        const data = await response.json();
        setResult(data);
        console.log("Dice rolled:", data.number);

        span.addEvent("dice_result", { value: data.number });
      } catch (err) {
        span.recordException(err);
        span.setStatus({ code: 2, message: err.message });
        console.error(err);
      } finally {
        span.end();
      }
    });
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>Roll Dice</h2>
      <button onClick={rollDice}>Roll Dice</button>
      {result && <p>Result: {result.number}</p>}
    </div>
  );
}

export default App;
