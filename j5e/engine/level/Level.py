from j5e.engine.level.Geometry import Ring, Coordinate, SegType, Line
from j5e.engine.elements.Agent import Lemming, Generator


class Level:

    # Duree d'un pas de temps, en secondes. Toutes les vitesses et tous les delais du jeu
    # se comptent en pas de temps (voir Agent)
    DEFAULT_TIME_STEP = 0.2

    def __init__(self, grid_size, name):
        """
        :param int grid_size: nombre de ligne et colonnes de la grille (hypothèse : carrée) 
        """
        self.grid_size = grid_size
        self.rings = [[Ring(Coordinate(row,col,SegType.RING)) for col in range(grid_size)] for row in range(grid_size) ]
        self.rows = [[Line(Coordinate(row,col,SegType.ROW)) for col in range(grid_size-1)] for row in range(grid_size) ]
        self.cols = [[Line(Coordinate(row,col,SegType.COL)) for col in range(grid_size)] for row in range(grid_size-1) ]
        self.agents = {}
        self.elements = {}
        self.remaining_to_win = float("inf")
        self.name = name
        self.time_step = Level.DEFAULT_TIME_STEP
     
    def get_elements(self, coord):
        if coord not in self.elements.keys():
            return []
        else:
            return self.elements[coord]

    def get_agents(self, coord):
        if coord not in self.agents.keys():
            return []
        else:
            return self.agents[coord]
        
    def add_agent(self, agent):
        if agent.coord not in self.agents:
            self.agents[agent.coord] = [] 
        self.agents[agent.coord].append(agent)

    def add_element(self, element):
        coord_elements = self.get_elements(element.coord)
        self.elements[element.coord] = coord_elements + [element]

    def rm_element(self, element):
        print(self.elements)
        print(element)
        self.elements[element.coord].remove(element)

    def delete_agent(self, agent):
        self.agents[agent.coord].remove(agent)

    def deactivate_ring(self, row, col):
        self.rings[row][col].active = False

    def deactivate_segment(self, row, col, segtype):
        lines = self.rows if segtype == "ROW" else self.cols
        lines[row][col].active = False

    def lines_with_ends(self):
        """Chaque segment, avec les deux anneaux qu'il relie : (ligne, ring_row, ring_col, heure) pour chaque bout"""
        for row in range(self.grid_size):
            for col in range(self.grid_size - 1):
                yield self.rows[row][col], (row, col, 3), (row, col + 1, 9)
        for row in range(self.grid_size - 1):
            for col in range(self.grid_size):
                yield self.cols[row][col], (row, col, 6), (row + 1, col, 12)

    def connect_active(self):
        """Branche chaque segment actif a ses deux anneaux, et debranche les autres.

        Regle du jeu : on ne coupe que des segments ou des anneaux entiers. Un segment n'est jamais
        branche a un seul bout : s'il touche un anneau inactif, il est inactif lui aussi.
        """
        for line, *ends in self.lines_with_ends():
            if not all(self.rings[row][col].active for row, col, _ in ends):
                line.active = False
            for end in ends:
                if line.active:
                    self.add_connection_to_ring(*end)
                else:
                    self.rm_connection_to_ring(*end)

    def add_connection_to_ring(self, ring_row, ring_col, hour):
        match hour:
            case 3: 
                self.rings[ring_row][ring_col].set_3h(self.rows[ring_row][ring_col])
            case 6:
                self.rings[ring_row][ring_col].set_6h(self.cols[ring_row][ring_col])
            case 9:
                self.rings[ring_row][ring_col].set_9h(self.rows[ring_row][ring_col-1])
            case 12 | 0:
                self.rings[ring_row][ring_col].set_12h(self.cols[ring_row-1][ring_col])        


    def rm_connection_to_ring(self, ring_row, ring_col, hour):
        match hour:
            case 3: 
                self.rings[ring_row][ring_col].set_3h(None)
            case 6:
                self.rings[ring_row][ring_col].set_6h(None)
            case 9:
                self.rings[ring_row][ring_col].set_9h(None)
            case 12 | 0:
                self.rings[ring_row][ring_col].set_12h(None)


    def is_over(self):
        return self.is_lost() or self.is_won() 

    def is_won(self):
        return self.remaining_to_win <= 0

    def is_lost(self):
        if self.remaining_to_win == float('inf'):
            return False

        nb_lemmings = 0        
        for agent_list in self.agents.values():
            for agent in agent_list:                
                if type(agent) is Lemming : nb_lemmings += 1
                elif type(agent) is Generator: nb_lemmings += agent.num_lemmings
        return nb_lemmings < self.remaining_to_win

    def copy(self):
        lvl = Level(self.grid_size, self.name)
        lvl.remaining_to_win = self.remaining_to_win
        lvl.time_step = self.time_step
        for segments, copies in ((self.rings, lvl.rings), (self.rows, lvl.rows), (self.cols, lvl.cols)):
            for segment_row, copy_row in zip(segments, copies):
                for segment, copy in zip(segment_row, copy_row):
                    copy.active = segment.active
        for ring_row, copy_row in zip(self.rings, lvl.rings):
            for ring, copy in zip(ring_row, copy_row):
                copy.clockwise = ring.clockwise
        lvl.connect_active()
        for agent_list in self.agents.values():
            for agent in agent_list:
                a = agent.copy()
                lvl.add_agent(a)
        for element_list in self.elements.values():
            for el in element_list:
                lvl.add_element(el.copy())
        return lvl

    def reverse_ring(self, row, col):
        self.get_segment(Coordinate(row, col, SegType.RING)).reverse_ring()

    def get_segment(self, coord):
        match coord.segment_type:
            case SegType.RING:
                return self.rings[coord.row][coord.col]
            case SegType.ROW:
                return self.rows[coord.row][coord.col]
            case SegType.COL:
                return self.cols[coord.row][coord.col]
            case other:
                return None