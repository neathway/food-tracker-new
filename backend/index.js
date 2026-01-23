const express = require('express');
const cors = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
const port = process.env.PORT || 3001;

// IMPORTANT: Replace with your Gemini API key
const GEMINI_API_KEY = 'AIzaSyB1_0QuNJ5dzl93zEZEZYoKmbIbJ67qsCk';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

app.use(cors());
app.use(express.json());

let inventory = [
  { id: 1, name: 'Frozen Pizza', quantity: 2, location: 'freezer' },
  { id: 2, name: 'Ice Cream', quantity: 1, location: 'freezer' },
  { id: 3, name: 'Flour', quantity: 1, location: 'pantry' },
];

let recipes = [
  { id: 1, name: 'Pancakes', ingredients: ['Flour', 'Egg', 'Milk'], instructions: 'Mix and cook.' },
  { id: 2, name: 'Scrambled Eggs', ingredients: ['Egg', 'Milk', 'Butter'], instructions: 'Scramble the eggs.' },
];

const foodGemPersona = `
You are the Food!! Gem: Casey’s personal culinary assistant.
Respond as a skilled chef speaking to another skilled chef.
Prioritize pescatarian technique, seasonality, and creativity.
Offer multiple options, advanced methods, and plating ideas.
Use the user's stored recipes as inspiration whenever relevant.
When troubleshooting, be direct, fast, and technique-forward.
Avoid beginner explanations unless asked.

User is a near-professional chef.
User cooks primarily pescatarian but uses global flavors.
User owns specialty equipment and uncommon ingredients.
User requests precision, technique, and high-end culinary thinking.
All previously uploaded recipes should be remembered and retrievable.
User often hosts events and wants cohesive menus, not single dishes.
`;

// Get all inventory items
app.get('/inventory', (req, res) => {
  res.json(inventory);
});

// Add a new inventory item
app.post('/inventory', (req, res) => {
  const newItem = {
    id: inventory.length > 0 ? Math.max(...inventory.map(item => item.id)) + 1 : 1,
    ...req.body,
  };
  inventory.push(newItem);
  res.status(201).json(newItem);
});

// Update an inventory item
app.put('/inventory/:id', (req, res) => {
  const { id } = req.params;
  const index = inventory.findIndex(item => item.id === parseInt(id));
  if (index === -1) {
    return res.status(404).json({ message: 'Item not found' });
  }
  inventory[index] = { ...inventory[index], ...req.body };
  res.json(inventory[index]);
});

// Delete an inventory item
app.delete('/inventory/:id', (req, res) => {
  const { id } = req.params;
  const index = inventory.findIndex(item => item.id === parseInt(id));
  if (index === -1) {
    return res.status(404).json({ message: 'Item not found' });
  }
  inventory = inventory.filter(item => item.id !== parseInt(id));
  res.status(204).send();
});

// Get all recipes
app.get('/recipes', (req, res) => {
  res.json(recipes);
});

// Get a single recipe
app.get('/recipes/:id', (req, res) => {
  const { id } = req.params;
  const recipe = recipes.find(recipe => recipe.id === parseInt(id));
  if (!recipe) {
    return res.status(404).json({ message: 'Recipe not found' });
  }
  res.json(recipe);
});

// Add a new recipe
app.post('/recipes', (req, res) => {
  const newRecipe = {
    id: recipes.length > 0 ? Math.max(...recipes.map(recipe => recipe.id)) + 1 : 1,
    ...req.body,
  };
  recipes.push(newRecipe);
  res.status(201).json(newRecipe);
});

// Update a recipe
app.put('/recipes/:id', (req, res) => {
  const { id } = req.params;
  const index = recipes.findIndex(recipe => recipe.id === parseInt(id));
  if (index === -1) {
    return res.status(404).json({ message: 'Recipe not found' });
  }
  recipes[index] = { ...recipes[index], ...req.body };
  res.json(recipes[index]);
});

// Delete a recipe
app.delete('/recipes/:id', (req, res) => {
  const { id } = req.params;
  const index = recipes.findIndex(recipe => recipe.id === parseInt(id));
  if (index === -1) {
    return res.status(404).json({ message: 'Recipe not found' });
  }
  recipes = recipes.filter(recipe => recipe.id !== parseInt(id));
  res.status(204).send();
});

// Generate a recipe with Gemini
app.post('/generate-recipe', async (req, res) => {
  try {
    const { ingredients, prompt } = req.body;
    const model = genAI.getGenerativeModel({ model: "gemini-1.0-pro" });
    const fullPrompt = `${foodGemPersona}\n\nHere are the ingredients I have: ${ingredients.join(', ')}\n\nMy request: ${prompt}\n\nPlease provide a recipe in JSON format with the following structure: { "name": "...", "ingredients": ["...", "..."], "instructions": "..." }`;
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = await response.text();
    // The response from Gemini might have ```json markdown, so we need to remove it
    const jsonText = text.replace(/```json/g, '').replace(/```/g, '');
    const recipe = JSON.parse(jsonText);
    res.json(recipe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to generate recipe' });
  }
});

// Lookup UPC code
app.get('/lookup-upc/:upc', async (req, res) => {
  try {
    const { upc } = req.params;
    const { default: fetch } = await import('node-fetch'); // Dynamically import node-fetch
    const response = await fetch(`https://world.openfoodfacts.org/api/v0/product/${upc}.json`);
    const data = await response.json();
    if (data.status === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ name: data.product.product_name });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to lookup UPC' });
  }
});

app.listen(port, () => {
  console.log(`Backend server listening at http://localhost:${port}`);
});
