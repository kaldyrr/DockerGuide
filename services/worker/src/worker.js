const apiBaseUrl = process.env.API_BASE_URL ?? "http://localhost:8000";
const intervalSeconds = Number(process.env.WORKER_INTERVAL_SECONDS ?? 20);

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function createTask() {
  const title = `Worker heartbeat ${new Date().toISOString()}`;
  const response = await fetch(`${apiBaseUrl}/api/tasks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title, source: "worker" }),
  });

  if (!response.ok) {
    throw new Error(`API returned ${response.status}`);
  }

  const task = await response.json();
  console.log(`Created task #${task.id}: ${task.title}`);
}

async function main() {
  console.log(`Worker talks to ${apiBaseUrl} every ${intervalSeconds}s`);

  while (true) {
    try {
      await createTask();
    } catch (error) {
      console.error(error.message);
    }

    await sleep(intervalSeconds * 1000);
  }
}

main();

