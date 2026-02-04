import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Predictions() {
  const gameTypes = ["30s", "1min", "3min", "5min"];
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-foreground mb-8">Game Predictions</h1>
        <Tabs defaultValue="1min" className="space-y-4">
          <TabsList>
            {gameTypes.map((type) => (
              <TabsTrigger key={type} value={type}>{type}</TabsTrigger>
            ))}
          </TabsList>
          {gameTypes.map((type) => (
            <TabsContent key={type} value={type} className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>{type} Game Prediction</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 border border-border rounded-lg">
                      <p className="text-sm text-muted-foreground">Color</p>
                      <p className="text-2xl font-bold text-green-500">Green</p>
                      <p className="text-sm text-muted-foreground">Confidence: 72%</p>
                    </div>
                    <div className="p-4 border border-border rounded-lg">
                      <p className="text-sm text-muted-foreground">Size</p>
                      <p className="text-2xl font-bold">Big</p>
                      <p className="text-sm text-muted-foreground">Confidence: 65%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}
