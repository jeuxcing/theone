import json
from collections import namedtuple
from os import path
from j5e.engine.level.Geometry import Direction, Coordinate, SegType
from j5e.engine.elements.Element import Exit, Teleporter
from j5e.engine.elements.Agent import Lemming, Generator
from j5e.engine.Actions import Actions
from j5e.engine.level.Level import Level

class LevelBuilder:

    def __init__(self):
        pass

    def load_level_from_json(json_file_path):
        json_level = json.loads(open(json_file_path).read())
        
        mandatory_names = ["grid_size", "geometry", "Exit", "required_to_win"]
        # optional : "Generator" "Teleporter" "Lemming" "time_step"
        data = json_to_named_tuple(mandatory_names, json_level)
        
        file_name = path.basename(json_file_path)
        lvl = Level(data.grid_size, file_name)
        if hasattr(data, "time_step"):
            if not (isinstance(data.time_step, (int, float)) and data.time_step > 0):
                raise ValueError(f"time_step doit etre une duree en secondes > 0 : {data.time_step!r}")
            lvl.time_step = data.time_step
        LevelBuilder.initialize_geomtry(lvl,data.geometry)
        if hasattr(data, "Lemming"):
            LevelBuilder.initialize_lemmings(lvl,data.Lemming)
        lvl.remaining_to_win = data.required_to_win
        LevelBuilder.initialize_exits(lvl,data.Exit)
        if hasattr(data, "Teleporter"):
            LevelBuilder.initialize_teleporters(lvl,data.Teleporter)
        if hasattr(data, "Generator"):
            LevelBuilder.initialize_generators(lvl,data.Generator)
        return lvl

    def initialize_geomtry(lvl, geometry):
        # Tout est actif par defaut. On ne desactive que des anneaux ou des segments entiers :
        # c'est ce qui decide des branchements (voir Level.connect_active)
        unknown = set(geometry) - {"inactive_rings", "inactive_segments"}
        if unknown:
            raise ValueError(f"geometry : cles inconnues {sorted(unknown)} (voir docs/levels-format.md)")
        for row, col in geometry.get("inactive_rings", []):
            lvl.deactivate_ring(row, col)
        for row, col, segtype in geometry.get("inactive_segments", []):
            lvl.deactivate_segment(row, col, segtype)
        lvl.connect_active()


    def initialize_lemmings(lvl, lemmings):
        mandatory_names = ["row_coord", "col_coord", "seg_type", "offset", "direction", "name"]
        for lemming in lemmings:
            data = json_to_named_tuple(mandatory_names, lemming)            
            dir = Direction.__getitem__(data.direction)
            coord = copy_coord(lvl, data.row_coord, data.col_coord, data.seg_type, data.offset)
            
            lvl.add_agent(Lemming(data.name, coord, dir, read_period(lemming, "period")))
            

    def initialize_exits(lvl, exits):
        mandatory_names = ["row_coord", "col_coord", "seg_type", "offset"] 
        # optional : "required_lemmings"
        for exit in exits:
            data = json_to_named_tuple(mandatory_names, exit)

            coord = copy_coord(lvl, data.row_coord, data.col_coord, data.seg_type, data.offset)

            if hasattr(data, "required_lemmings"):
                lvl.add_element(Exit(coord, data.required_lemmings))
            else:
                lvl.add_element(Exit(coord))

        
    def initialize_teleporters(lvl, teleporters):
        mandatory_names = ["row_coord", "col_coord", "seg_type", "offset", "dest_row_coord", "dest_col_coord", "dest_seg_type", "dest_offset"]

        for teleporter in teleporters:
            data = json_to_named_tuple(mandatory_names, teleporter)
            
            coord_src = copy_coord(lvl, data.row_coord, data.col_coord, data.seg_type, data.offset)
            coord_dest = copy_coord(lvl, data.dest_row_coord, data.dest_col_coord, data.dest_seg_type, data.dest_offset)

            lvl.add_element(Teleporter(coord_src, coord_dest))

    def initialize_generators(lvl, generators):
        mandatory_names = ["row_coord", "col_coord", "seg_type", "offset", "direction", "lemming_number"]

        for generator in generators:
            data = json_to_named_tuple(mandatory_names, generator)
            dir = Direction.__getitem__(data.direction)            
            coord = copy_coord(lvl, data.row_coord, data.col_coord, data.seg_type, data.offset)
            num_lemmings = data.lemming_number

            lvl.add_agent(Generator(coord, num_lemmings, dir,
                                    read_period(generator, "period"), read_period(generator, "lemming_period")))

def read_period(dico, name):
    """Periode facultative d'un agent, en pas de temps (1 par defaut) : un entier >= 1"""
    period = dico.get(name, 1)
    if not (isinstance(period, int) and not isinstance(period, bool) and period >= 1):
        raise ValueError(f"{name} doit etre un nombre entier de pas de temps >= 1 : {period!r}")
    return period

def copy_coord(lvl, row_coord, col_coord, seg_type, offset):
    seg = lvl.get_segment(Coordinate(row_coord, col_coord, SegType[seg_type]))
    return seg.coord.copy(offset)

def json_to_named_tuple(mandatory_names, dico):
    # Vérifie la présence des clés obligatoires
    for name in mandatory_names:
        if name not in dico:
            print(f"error : attribute {name} not found in json config file ")
            return None

    # Remplis les valeurs associées aux clés
    keys = [x for x in dico.keys()]
    JsonObject = namedtuple('JsonObject', keys)

    values = []
    for key in keys:
        values.append(dico[key])
    
    return JsonObject(*values)
