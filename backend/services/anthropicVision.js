import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

const MODEL = "claude-sonnet-5";

// Forcing a tool call gives us reliable structured JSON back instead of
// parsing free-form text out of the model's reply.
const ANALYSIS_TOOL = {
  name: "log_food_analysis",
  description:
    "Record the nutritional analysis of the food shown in the photo.",
  input_schema: {
    type: "object",
    properties: {
      meal_name: {
        type: "string",
        description:
          "Short human-friendly name for the overall plate/meal, e.g. 'Grilled chicken with rice and broccoli'.",
      },
      items: {
        type: "array",
        description: "Each distinct food item visible in the photo.",
        items: {
          type: "object",
          properties: {
            name: { type: "string" },
            estimated_quantity: {
              type: "string",
              description: "Portion estimate, e.g. '1 cup', '150 g', '1 medium'.",
            },
            calories: { type: "number" },
            protein_g: { type: "number" },
            carbs_g: { type: "number" },
            fat_g: { type: "number" },
          },
          required: ["name", "estimated_quantity", "calories", "protein_g", "carbs_g", "fat_g"],
        },
      },
      total_calories: { type: "number" },
      total_protein_g: { type: "number" },
      total_carbs_g: { type: "number" },
      total_fat_g: { type: "number" },
      confidence: {
        type: "string",
        enum: ["low", "medium", "high"],
        description: "How confident the estimate is, given photo angle, lighting and portion visibility.",
      },
      notes: {
        type: "string",
        description: "Any caveats worth surfacing to the user, e.g. hidden oils/sauces, unclear portion size.",
      },
    },
    required: [
      "meal_name",
      "items",
      "total_calories",
      "total_protein_g",
      "total_carbs_g",
      "total_fat_g",
      "confidence",
    ],
  },
};

const SYSTEM_PROMPT = `You are a nutrition estimation engine embedded in a calorie-tracking app, in the same spirit as Cal AI, SnapCalorie and CalFix.
Given a single photo of food, identify each distinct food item, estimate realistic portion sizes from visual cues (plate size, utensils, hands, packaging), and estimate calories and macros (protein, carbs, fat in grams) per item and in total.
Use your best culinary and nutritional judgement for home-cooked and restaurant food alike. Account for likely cooking oils, sauces and dressings even if not clearly visible, and note that assumption.
Always call the log_food_analysis tool exactly once with your best estimate — never refuse and never ask a clarifying question, since the user cannot respond. If the photo does not contain food, still call the tool: set items to an empty array, all totals to 0, confidence to "low", and explain in notes that no food was detected.`;

/**
 * @param {Buffer} imageBuffer
 * @param {string} mimeType e.g. "image/jpeg"
 * @returns {Promise<object>} structured nutrition analysis
 */
export async function analyzeFoodPhoto(imageBuffer, mimeType) {
  const base64Image = imageBuffer.toString("base64");

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 1536,
    system: SYSTEM_PROMPT,
    tools: [ANALYSIS_TOOL],
    tool_choice: { type: "tool", name: "log_food_analysis" },
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: mimeType,
              data: base64Image,
            },
          },
          {
            type: "text",
            text: "Analyze this food photo and log its nutrition using the log_food_analysis tool.",
          },
        ],
      },
    ],
  });

  const toolUse = response.content.find(
    (block) => block.type === "tool_use" && block.name === "log_food_analysis"
  );

  if (!toolUse) {
    throw new Error("Model did not return a structured analysis.");
  }

  return toolUse.input;
}
