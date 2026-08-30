from typing import List, Dict, Any

class Arena:
    """Arena definition with boundary dimensions, static obstacles, and spawn points."""
    def __init__(self, name: str = "Neo Cyber Arena", width: float = 1600.0, height: float = 1200.0):
        self.name = name
        self.width = width
        self.height = height
        
        # Static obstacles (AABB rects: x, y, width, height)
        self.obstacles: List[Dict[str, float]] = [
            # Central pillar cluster
            {"x": 700, "y": 500, "width": 200, "height": 200},
            
            # Corner barriers
            {"x": 250, "y": 200, "width": 150, "height": 100},
            {"x": 1200, "y": 200, "width": 150, "height": 100},
            {"x": 250, "y": 900, "width": 150, "height": 100},
            {"x": 1200, "y": 900, "width": 150, "height": 100},
            
            # Mid-side covers
            {"x": 150, "y": 550, "width": 100, "height": 150},
            {"x": 1350, "y": 550, "width": 100, "height": 150},
            {"x": 725, "y": 150, "width": 150, "height": 80},
            {"x": 725, "y": 970, "width": 150, "height": 80},
        ]

        # 8 fixed spawn points distributed evenly
        self.spawn_points: List[Dict[str, float]] = [
            {"x": 100, "y": 100},
            {"x": 1500, "y": 100},
            {"x": 100, "y": 1100},
            {"x": 1500, "y": 1100},
            {"x": 800, "y": 100},
            {"x": 800, "y": 1100},
            {"x": 100, "y": 600},
            {"x": 1500, "y": 600},
        ]

        # Designated spots where power-ups can spawn
        self.powerup_spawn_spots: List[Dict[str, float]] = [
            {"x": 800, "y": 350},
            {"x": 800, "y": 850},
            {"x": 450, "y": 600},
            {"x": 1150, "y": 600},
            {"x": 450, "y": 350},
            {"x": 1150, "y": 850},
        ]

    def to_dict(self) -> Dict[str, Any]:
        return {
            "name": self.name,
            "width": self.width,
            "height": self.height,
            "obstacles": self.obstacles,
            "spawn_points": self.spawn_points,
            "powerup_spots": self.powerup_spawn_spots
        }
