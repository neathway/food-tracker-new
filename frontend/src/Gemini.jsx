import { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
} from '@mui/material';

function Gemini() {
  const [prompt, setPrompt] = useState('');
  const [generatedRecipe, setGeneratedRecipe] = useState(null);
  const [inventory, setInventory] = useState([]);

  useEffect(() => {
    fetch('https://food-tracker-new.onrender.com/inventory')
      .then(response => response.json())
      .then(data => setInventory(data));
  }, []);

  const handleGenerateRecipe = (event) => {
    event.preventDefault();
    const ingredients = inventory.map(item => item.name);
    
    // Then, call the generate-recipe endpoint
    fetch('https://food-tracker-new.onrender.com/generate-recipe', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ingredients, prompt }),
    })
      .then(response => response.json())
      .then(data => {
        setGeneratedRecipe(data);
      });
  };

  const handleGeneratePromptFromInventory = () => {
    if (inventory.length > 0) {
      const inventoryNames = inventory.map(item => item.name);
      setPrompt(`I have the following ingredients in my house: ${inventoryNames.join(', ')}. Please propose three recipes that I can make.`);
    } else {
      setPrompt('I have no ingredients in my house. Please propose three recipes that I can make.');
    }
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        Generate Recipe with Gemini
      </Typography>
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item>
          <Button variant="contained" onClick={handleGeneratePromptFromInventory}>Generate Prompt from Inventory</Button>
        </Grid>
      </Grid>
      <form onSubmit={handleGenerateRecipe}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Prompt"
              name="prompt"
              multiline
              rows={4}
              placeholder="Enter a prompt (e.g., 'a light and refreshing snack')"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <Button type="submit" variant="contained">Generate Recipe</Button>
          </Grid>
        </Grid>
      </form>
      {generatedRecipe && (
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              {generatedRecipe.name}
            </Typography>
            <Typography variant="h6" gutterBottom>
              Ingredients
            </Typography>
            <Typography variant="body1">
              {generatedRecipe.ingredients.join(', ')}
            </Typography>
            <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
              Instructions
            </Typography>
            <Typography variant="body1">
              {generatedRecipe.instructions}
            </Typography>
          </CardContent>
        </Card>
      )}
    </Container>
  );
}

export default Gemini;
