import { useState } from 'react';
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

  const handleGenerateRecipe = (event) => {
    event.preventDefault();
    // First, fetch the current inventory
    fetch('https://era-uncongenial-fluently.ngrok-free.dev/inventory')
      .then(response => response.json())
      .then(inventoryData => {
        const ingredients = inventoryData.map(item => item.name);
        
        // Then, call the generate-recipe endpoint
        fetch('https://era-uncongenial-fluently.ngrok-free.dev/generate-recipe', {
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
      });
  };

  return (
    <Container>
      <Typography variant="h4" gutterBottom>
        Generate Recipe with Gemini
      </Typography>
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
