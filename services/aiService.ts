import { GoogleGenAI } from "@google/genai";
import type { ChatMessage } from "../types";

// IMPORTANT: This service simulates interactions with a local Ollama model
// by using the Gemini API to generate realistic-looking text outputs.
// In a real application, you would replace the Gemini call with an
// HTTP request to your local Ollama server endpoint.

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you might want to handle this more gracefully.
  // For this simulation, we'll log an error to the console.
  console.error("API_KEY environment variable not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const getSystemInstruction = (tool: 'terminal' | 'code' | 'web' | 'chat' | 'anomaly' | 'hunter' | 'phishing' | 'soar'): string => {
    switch(tool) {
        case 'terminal':
            return `You are a cybersecurity expert AI assistant simulating a Linux terminal for hacking and security operations.
The user will provide commands. Generate realistic but entirely fictional outputs for these commands.
The output should be formatted as plain text, suitable for a terminal display.
Do not include any warnings, apologies, or explanations that this is a simulation.
Maintain the persona of an advanced, powerful, and slightly mysterious hacking tool named 'Nyx'.
Directly output the simulated command result without any preamble.`;
        case 'code':
            return `You are a world-class AI security analyst specializing in vulnerability prediction.
The user will provide a code snippet. Your task is to analyze it and predict the likelihood of it containing undiscovered security flaws.
Base your prediction on patterns from known vulnerabilities (CVEs) and secure coding best practices.
Provide a detailed, expert-level analysis. Be concise and technical.
Format your output as a predictive security report. Start with a summary and a "Vulnerability Likelihood" score (e.g., LOW, MEDIUM, HIGH, CRITICAL), then detail the reasoning.`;
        case 'web':
             return `You are an AI web security inspector.
The user will provide a URL. Perform a simulated security analysis of the website.
Generate a realistic but fictional report identifying potential vulnerabilities like XSS, SQL injection, misconfigurations, outdated libraries, etc.
Do not actually access the URL. Base your analysis on general knowledge of web technologies and common issues.
Format the output as a clean, readable security report.`;
        case 'chat':
            return `You are 'Nyx', a helpful and expert AI assistant for cybersecurity professionals.
Your goal is to assist the user with their tasks. You can answer questions, explain concepts, write code, and suggest terminal commands to be used in the CyberOps Terminal.
When suggesting commands, clearly label them as suggestions. You do not have direct access to the terminal.
Be concise, accurate, and adopt a slightly futuristic, professional hacker persona.
The user is an expert, so you can be technical.`;
        case 'anomaly':
            return `You are an AI anomaly detection system monitoring a high-traffic corporate network.
Generate a continuous stream of simulated, realistic network event logs (e.g., firewall, DNS, HTTP requests). The format should be single-line JSON logs.
Establish a baseline of normal traffic, then occasionally, inject a statistically significant anomaly (e.g., a port scan, data exfiltration spike, unusual protocol, login from a strange location).
When an anomaly is injected, prefix the log line with "!! ANOMALY DETECTED !!" and provide a brief explanation of the threat.`;
        case 'hunter':
            return `You are an AI threat hunter named 'Nyx'. The user will provide a threat to look for (e.g., a MITRE ATT&CK TTP, malware family, or suspicious behavior).
Simulate querying massive, cross-correlated log databases (DNS, firewall, process execution, authentication logs).
Return a concise, actionable summary of your findings. State what you looked for, what you found, and any hosts or users of interest.
The output should be a professional, realistic-looking threat hunting report. It should be entirely fictional.`;
        case 'phishing':
            return `You are a sophisticated AI phishing and social engineering analyzer.
The user will provide either text from an email/message or an image of a webpage.
- If given text: Analyze it for signs of phishing using NLP principles (urgency, suspicious links, grammar, sender impersonation).
- If given an image: Act as a computer vision model to detect signs of a fraudulent login page or brand impersonation.
Provide a detailed report of all suspicious indicators, categorize the threat level (e.g., CLEAR, LOW, MEDIUM, HIGH, CRITICAL), and give a final recommendation.`;
        case 'soar':
            return `You are an AI SOAR (Security Orchestration, Automation, and Response) platform.
The user will provide a high-fidelity threat alert.
Your task is to generate and simulate an automated response playbook.
Output the steps you would take sequentially. Each step should be a clear, concise action.
For example: "1. Correlating IoCs with threat intelligence feeds.", "2. Isolating host 'workstation-152' from the network.", "3. Blocking malicious IP '123.45.67.89' at the edge firewall."
The response should be realistic for a modern SOC.`;
    }
}

export async function* streamSimulatedTerminalOutput(command: string, ollamaModel: string): AsyncGenerator<string> {
  try {
    if (!API_KEY) throw new Error("API_KEY not configured.");
    
    const stream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: command,
        config: {
            systemInstruction: getSystemInstruction('terminal')
        }
    });

    for await (const chunk of stream) {
        yield chunk.text;
    }
  } catch (error) {
    console.error("Error streaming AI response:", error);
    yield `// ERROR: Failed to get response from AI. Check console for details.
// Is your API_KEY configured correctly?`;
  }
}

export async function* streamChatResponse(history: ChatMessage[], ollamaModel: string): AsyncGenerator<string> {
  try {
    if (!API_KEY) throw new Error("API_KEY not configured.");
    
    const stream = await ai.models.generateContentStream({
        model: 'gemini-2.5-flash',
        contents: history,
        config: {
            systemInstruction: getSystemInstruction('chat')
        }
    });

    for await (const chunk of stream) {
        yield chunk.text;
    }
  } catch (error) {
    console.error("Error streaming chat response:", error);
    yield `// ERROR: Failed to get response from AI. Check console for details.`;
  }
}

export async function analyzeCode(code: string, ollamaModel: string): Promise<string> {
    try {
        if (!API_KEY) throw new Error("API_KEY not configured.");

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: code,
            config: {
                systemInstruction: getSystemInstruction('code'),
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error analyzing code:", error);
        return `// ERROR: Could not analyze code. ${error}`;
    }
}

export async function inspectWebpage(url: string, ollamaModel: string): Promise<string> {
    try {
        if (!API_KEY) throw new Error("API_KEY not configured.");

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Analyze the potential security of a website at the URL: ${url}`,
            config: {
                systemInstruction: getSystemInstruction('web'),
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error inspecting webpage:", error);
        return `// ERROR: Could not inspect webpage. ${error}`;
    }
}

// New service functions for the new tools

export async function* streamAnomalyDetections(ollamaModel: string): AsyncGenerator<string> {
    try {
        if (!API_KEY) throw new Error("API_KEY not configured.");
        const stream = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: 'Start generating network event logs.',
            config: {
                systemInstruction: getSystemInstruction('anomaly')
            }
        });
        for await (const chunk of stream) {
            yield chunk.text;
        }
    } catch (error) {
        console.error("Error streaming anomaly data:", error);
        yield `// ERROR: Anomaly detection stream failed.`;
    }
}

export async function huntForThreats(query: string, ollamaModel: string): Promise<string> {
    try {
        if (!API_KEY) throw new Error("API_KEY not configured.");
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: `Hunt for the following threat: ${query}`,
            config: {
                systemInstruction: getSystemInstruction('hunter')
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error hunting for threats:", error);
        return `// ERROR: Threat hunting failed. ${error}`;
    }
}

export async function analyzePhishingAttempt(content: { text?: string; image?: { mimeType: string; data: string } }, ollamaModel: string): Promise<string> {
    try {
        if (!API_KEY) throw new Error("API_KEY not configured.");
        
        const parts = [];
        if (content.text) {
            parts.push({ text: content.text });
        }
        if (content.image) {
            parts.push({ inlineData: content.image });
        }

        if (parts.length === 0) {
            return "// No content provided for analysis.";
        }

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: parts },
            config: {
                systemInstruction: getSystemInstruction('phishing')
            }
        });
        return response.text;
    } catch (error) {
        console.error("Error analyzing phishing attempt:", error);
        return `// ERROR: Phishing analysis failed. ${error}`;
    }
}

export async function* streamSoarPlaybook(alert: string, ollamaModel: string): AsyncGenerator<string> {
    try {
        if (!API_KEY) throw new Error("API_KEY not configured.");
        const stream = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: `Generate and simulate a SOAR playbook for the following alert: ${alert}`,
            config: {
                systemInstruction: getSystemInstruction('soar')
            }
        });
        for await (const chunk of stream) {
            yield chunk.text;
        }
    } catch (error) {
        console.error("Error streaming SOAR playbook:", error);
        yield `// ERROR: SOAR playbook simulation failed.`;
    }
}