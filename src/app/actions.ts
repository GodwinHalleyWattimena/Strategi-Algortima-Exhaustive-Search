"use server";

import { spawn } from "child_process";
import path from "path";

export async function calculatePartition(numbers: number[]): Promise<any> {
    if (!Array.isArray(numbers)) {
        throw new Error("Invalid input. Expected an array of numbers.");
    }

    return new Promise((resolve, reject) => {
        // Menentukan lokasi app.py di root proyek Next.js
        const scriptPath = path.resolve(process.cwd(), "app.py");

        const pythonProcess = spawn("python", [scriptPath]);

        let resultData = "";
        let errorData = "";

        pythonProcess.stdout.on("data", (data) => {
            resultData += data.toString();
        });

        pythonProcess.stderr.on("data", (data) => {
            errorData += data.toString();
        });

        pythonProcess.on("close", (code) => {
            if (code !== 0) {
                console.error("Python Error:", errorData);
                reject(new Error("Komputasi Python gagal: " + errorData));
                return;
            }

            try {
                const parsedResult = JSON.parse(resultData);
                resolve(parsedResult);
            } catch (err: any) {
                reject(new Error("Gagal memproses hasil Python: " + err.message));
            }
        });

        // Mengirimkan data input melalui stdin ke app.py
        pythonProcess.stdin.write(JSON.stringify({ numbers }));
        pythonProcess.stdin.end();
    });
}
