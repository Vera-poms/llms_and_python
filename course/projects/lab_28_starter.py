%%writefile twin_demo.json
{
  "title": "...",
  "preflight": [
    {"item": "wifi works on this laptop", "done": true},
    {"item": "...", "done": false}
  ],
  "steps": [
    {
      "step": "Welcome",
      "say": "...",
      "do": "...",
      "seconds": 20,
      "live": false,
      "backup": ""
    },
    {
      "step": "...",
      "say": "...",
      "do": "...",
      "seconds": 0,
      "live": false,
      "backup": ""
    }
  ]
}
