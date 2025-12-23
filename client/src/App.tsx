import { fetchServerSentEvents, useChat } from "@tanstack/ai-react";
import { useState } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
function App() {
  const [input, setInput] = useState("");

  const { messages, sendMessage, isLoading } = useChat({
    connection: fetchServerSentEvents("http://localhost:4000/chat"),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      sendMessage(input);
      setInput("");
    }
  };
  // Fully typed messages!

  return (
    <div className="w-full max-w-4xl mx-auto my-4 p-4 border rounded">
      <h1>Chat with LLama!</h1>
      <div className="mb-4 space-y-2">
        {messages.map((msg) => (
          <div className="p-2 border rounded" key={msg.id}>
            {msg.parts.map((part) => (
              <div>
                {part.type === "text" ? (
                  <Markdown remarkPlugins={[remarkGfm]}>
                    {part.content}
                  </Markdown>
                ) : null}
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="flex gap-2 items-center justify-between">
        <input
          className="flex-1 border rounded p-2"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer"
          onClick={handleSubmit}
          disabled={isLoading}
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default App;
