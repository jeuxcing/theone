from abc import abstractmethod
from j5e.engine.GameExceptions import OutOfLedsException
from j5e.engine.Actions import Actions
from j5e.engine.elements.AbstractElement import AbstractElement

#Autonomous elements
class Agent(AbstractElement):
    next_id = 0

    def __init__(self, name, coord, period = 1):
        super().__init__(coord)
        self.name = name
        self.turn_to_wait = period
        self.period = period
        self.id = Agent.next_id
        Agent.next_id += 1

    @abstractmethod
    def act(self):
        pass
    
    def play(self):
        self.turn_to_wait -= 1
        if not self.turn_to_wait:
            action = self.act()
            self.turn_to_wait = self.period    
            return action
        else:
            return Actions.NOTHING

    
class Lemming(Agent):

    def __init__(self, name, coord, dir, period=1):
        super().__init__(name, coord, period)
        self.dir = dir

    def act(self):
        return Actions.MOVE

    def copy(self):
        return Lemming(self.name, self.coord, self.dir, self.period)


class Generator(Agent):
    next_idx = 0

    def __init__(self, coord, num_lemmings, dir, gen_period=1, lemming_period=1):    
        super().__init__(f"Gen_{Generator.next_idx}", coord, gen_period)
        Generator.next_idx += 1
        self.num_lemmings = num_lemmings
        self.period = gen_period
        self.dir = dir
        self.lemming_period = lemming_period

    def act(self):
        if self.num_lemmings>0:
            self.num_lemmings -= 1
            return Actions.BIRTH
        
    def copy(self):
        return Generator(self.coord, self.num_lemmings, self.dir, self.period, self.lemming_period)