# -*- coding: utf-8 -*-
"""Selective Precomp 0.4 - includes selected Groups, Gizmos and Precomp references."""
import json
import os
import re
import shutil
import tempfile
import traceback

import nuke
try:
    from PySide6 import QtWidgets
except ImportError:
    from PySide2 import QtWidgets

try:
    if _WINDOW is not None:
        _WINDOW.close()
except Exception:
    pass

_WINDOW = None
TITLE = "Selective Precomp 0.4"
ORIGINAL_MODES = (("Add backdrop", "backdrop"), ("Delete", "delete"), ("No change", "keep"))


def script_extension():
    if nuke.env.get("nc"):
        return ".nknc"
    if nuke.env.get("indie"):
        return ".nkind"
    return ".nk"


def root_nodes():
    return list(nuke.root().nodes())


def select_only(nodes):
    for node in root_nodes():
        node.setSelected(node in nodes)


def included_nodes(nodes):
    """Include group internals when checking dependency ownership.

    A nested Precomp remains an external script reference, as in a native copy.
    """
    result = []
    seen = set()

    def visit(node):
        if node in seen:
            return
        seen.add(node)
        result.append(node)
        if isinstance(node, nuke.Group) and node.Class() != "Precomp":
            for child in node.nodes():
                visit(child)

    for node in nodes:
        visit(node)
    return result


def layout_nodes(nodes, prefix=""):
    """Map editable Group children by relative path without editing Gizmo/Precomp internals."""
    result = {}
    for node in nodes:
        path = prefix + node.name()
        result[path] = node
        if node.Class() == "Group":
            result.update(layout_nodes(node.nodes(), path + "."))
    return result


def capture_layout(nodes):
    """Snapshot before nodePaste can translate the selection."""
    layout = {}
    for name, node in layout_nodes(nodes).items():
        item = {"x": node.xpos(), "y": node.ypos(),
                "width": max(80, node.screenWidth()),
                "height": max(20, node.screenHeight())}
        if node.Class() == "BackdropNode":
            item["bdwidth"] = node["bdwidth"].value()
            item["bdheight"] = node["bdheight"].value()
            item["width"] = item["bdwidth"]
            item["height"] = item["bdheight"]
        layout[name] = item
    return layout


def restore_layout(copies, layout):
    """Restore coordinates explicitly instead of relying on paste placement."""
    for name, item in layout.items():
        node = copies[name]
        node.setXYpos(item["x"], item["y"])
        for knob in ("bdwidth", "bdheight"):
            if knob in item:
                node[knob].setValue(item[knob])


def verify_layout(copies, layout):
    for name, item in layout.items():
        node = copies.get(name)
        if node is None or (node.xpos(), node.ypos()) != (item["x"], item["y"]):
            raise RuntimeError("Node layout changed during export/reload: " + name)
        for knob in ("bdwidth", "bdheight"):
            if knob in item and node[knob].value() != item[knob]:
                raise RuntimeError("Backdrop size changed during export/reload: " + name)


def place_in_row(node, preferred_x, y, occupied):
    """Place new IO nodes outside the source tree, without moving originals."""
    x = int(preferred_x)
    width = max(80, node.screenWidth())
    gap = 40
    while True:
        collisions = [(left, right) for left, right in occupied
                      if x < right + gap and x + width + gap > left]
        if not collisions:
            break
        x = int(max(right for _, right in collisions) + gap)
    node.setXYpos(x, int(y))
    occupied.append((x, x + width))


def port_label(node, index):
    if node.Class() == "Merge2" and index < 3:
        return "{} ({})".format(index, ("B", "A", "mask")[index])
    return str(index)


def attach(node, index, source):
    if not node.canSetInput(index, source):
        raise RuntimeError("Cannot connect {} input {}.".format(node.name(), index))
    node.setInput(index, source)
    if node.input(index) != source:
        raise RuntimeError("Connection failed: {} input {}.".format(node.name(), index))


def validate(nodes, inputs, outputs):
    current = root_nodes()
    if not nodes or any(node not in current for node in nodes):
        raise ValueError("Captured nodes changed or were deleted. Open the tool again.")
    for node in nodes:
        if node.Class() in ("Input", "Output", "Viewer", "BackdropNode"):
            raise ValueError("Do not include existing Input/Output/Viewer/Backdrop nodes.")
        if node.clones():
            raise ValueError("Declone the selected nodes before exporting.")
        for knob in node.knobs().values():
            if isinstance(knob, nuke.File_Knob):
                raw = knob.value()
                if raw and ("[" in raw or not os.path.isabs(os.path.expandvars(os.path.expanduser(raw)))):
                    raise ValueError("Use absolute, non-expression file paths before exporting: {}.{}".format(
                        node.name(), knob.name()))
    if not outputs:
        raise ValueError("Add at least one Output.")
    slots = set()
    for row in inputs:
        node, port = row["node"], row["port"]
        if node not in nodes or not 0 <= port < node.maxInputs():
            raise ValueError("An Input target is no longer valid.")
        key = (node.name(), port)
        if key in slots:
            raise ValueError("The same input port was registered twice.")
        slots.add(key)
        if node.input(port) in nodes:
            raise ValueError("An Input would replace an internal connection: {} / {}.".format(*key))
    for row in outputs:
        if row["node"] not in nodes:
            raise ValueError("An Output target is no longer valid.")
    missing = []
    for node in nodes:
        for port in range(node.inputs()):
            source = node.input(port)
            if source is not None and source not in nodes and (node.name(), port) not in slots:
                missing.append("{} / {}".format(node.name(), port_label(node, port)))
    if missing:
        raise ValueError("Register these external connections as Inputs, or include their sources:\n" + "\n".join(missing))
    flags = nuke.EXPRESSIONS | nuke.HIDDEN_INPUTS
    if hasattr(nuke, "LINKINPUTS"):
        flags |= nuke.LINKINPUTS
    scope = included_nodes(nodes)
    for node in scope:
        foreign = [d for d in node.dependencies(flags) if d not in scope and d != nuke.root()]
        if foreign:
            raise ValueError("External expression/link/hidden dependency: {} -> {}.\nResolve this dependency before exporting.".format(
                node.name(), ", ".join(d.fullName() for d in foreign)))


def render_path_for(pattern, index, multiple):
    if not multiple:
        return pattern
    folder, basename = os.path.split(pattern)
    return os.path.join(folder, "out{:02d}_{}".format(index + 1, basename)).replace("\\", "/")


def render_path_in_folder(folder, current_path, script_path):
    """Change only the folder; retain the filename and frame pattern."""
    filename = os.path.basename(current_path.replace("\\", "/"))
    if not filename or os.path.splitext(filename)[1].lower() != ".exr":
        stem = os.path.splitext(os.path.basename(script_path.replace("\\", "/")))[0]
        filename = (stem or "selective_precomp_v01") + ".####.exr"
    return os.path.join(folder, filename).replace("\\", "/")


def validate_original_mode(nodes, active_source, mode, reconnect):
    if mode not in {value for _, value in ORIGINAL_MODES}:
        raise ValueError("Choose a valid Original nodes option.")
    if mode != "delete":
        return
    # A single Precomp cannot preserve independent downstream image results.
    for outside in root_nodes():
        if outside in nodes:
            continue
        for index in range(outside.inputs()):
            source = outside.input(index)
            if source in nodes and (source != active_source or not reconnect):
                raise ValueError(
                    "Cannot delete originals: {} input {} still uses {}. "
                    "Choose Add backdrop / No change, or route this connection through the active Output.".format(
                        outside.name(), index, source.name()))
    flags = nuke.EXPRESSIONS | nuke.HIDDEN_INPUTS
    if hasattr(nuke, "LINKINPUTS"):
        flags |= nuke.LINKINPUTS
    scope = included_nodes(nodes)
    for outside in [nuke.root()] + list(nuke.allNodes(recurseGroups=True)):
        if outside in scope:
            continue
        if any(source in scope for source in outside.dependencies(flags)):
            raise ValueError("Cannot delete originals: {} references a selected node through an expression, link or hidden input. "
                             "Choose Add backdrop / No change.".format(outside.fullName()))


def arrange_originals(nodes, mode, result):
    """Run only after export, reload and all external reconnections succeed."""
    if mode == "keep":
        return
    if mode == "delete":
        for node in nodes:
            nuke.delete(node)
        return
    left = min(node.xpos() for node in nodes) - 40
    top = min(node.ypos() for node in nodes) - 80
    right = max(node.xpos() + max(80, node.screenWidth()) for node in nodes) + 40
    bottom = max(node.ypos() + max(20, node.screenHeight()) for node in nodes) + 40
    z_order = min([node["z_order"].value() for node in root_nodes()
                   if node.Class() == "BackdropNode"] + [0]) - 1
    backdrop = nuke.nodes.BackdropNode(name="Precomp_Originals")
    backdrop.setXYpos(left, top)
    backdrop["bdwidth"].setValue(right - left)
    backdrop["bdheight"].setValue(bottom - top)
    backdrop["label"].setValue("Original nodes\n" + result.name())
    backdrop["note_font_size"].setValue(24)
    backdrop["tile_color"].setValue(0x354552FF)
    backdrop["z_order"].setValue(z_order)
    result.setXYpos(int((left + right) / 2) - 40, bottom + 70)


OUTPUT_CALLBACK = r'''
if nuke.thisKnob().name() == "sp_output":
    import json
    _sp_node = nuke.thisNode()
    _sp_names = json.loads(_sp_node["sp_output_nodes"].value())
    _sp_index = int(_sp_node["sp_output"].getValue())
    _sp_node["output"].setValue(_sp_names[_sp_index])
    _sp_enable = _sp_node.knob("useOutput")
    if _sp_enable is None:
        _sp_enable = _sp_node.knob("use_output")
    if _sp_enable is not None:
        _sp_enable.setValue(True)
    _sp_reading = _sp_node.knob("reading")
    if _sp_reading is not None:
        _sp_reading.setValue(False)
'''


def configure_outputs(precomp, write_names, labels, active):
    enable = precomp.knob("useOutput")
    if enable is None:
        enable = precomp.knob("use_output")
    if enable is None or precomp.knob("output") is None:
        raise RuntimeError("This Nuke version does not expose the expected Precomp output controls.")
    precomp.addKnob(nuke.Tab_Knob("sp_tab", "Selective Precomp"))
    names = nuke.String_Knob("sp_output_nodes", "")
    names.setValue(json.dumps(write_names))
    names.setVisible(False)
    precomp.addKnob(names)
    choices = ["{:02d} {}".format(i + 1, name) for i, name in enumerate(labels)]
    knob = nuke.Enumeration_Knob("sp_output", "Active output", choices)
    precomp.addKnob(knob)
    knob.setValue(active)
    precomp["output"].setValue(write_names[active])
    enable.setValue(True)
    if precomp.knob("reading") is not None:
        precomp["reading"].setValue(False)
    precomp.addKnob(nuke.Text_Knob(
        "sp_help", "", "Output changes select a Write branch and turn off cached reading."))
    old = precomp["knobChanged"].value()
    precomp["knobChanged"].setValue((old + "\n" if old else "") + OUTPUT_CALLBACK)


def build_precomp(nodes, inputs, outputs, active, destination, render_pattern, reconnect, original_mode="backdrop", layout_backdrops=None):
    """Export and verify first, then apply the chosen original-node treatment."""
    validate(nodes, inputs, outputs)
    layout_backdrops = list(layout_backdrops or [])
    if any(node not in root_nodes() or node.Class() != "BackdropNode" for node in layout_backdrops):
        raise ValueError("A selected Backdrop changed or was deleted. Open the tool again.")
    copy_nodes = list(nodes) + layout_backdrops
    source_layout = capture_layout(copy_nodes)
    outer_layout = [source_layout[node.name()] for node in copy_nodes]
    input_y = min(item["y"] for item in outer_layout) - 140
    write_y = max(item["y"] + item["height"] for item in outer_layout) + 100
    destination = os.path.abspath(os.path.expanduser(destination)).replace("\\", "/")
    folder = os.path.dirname(destination)
    if os.path.splitext(destination)[1].lower() != script_extension():
        raise ValueError("Script extension must be {} for this Nuke edition.".format(script_extension()))
    if not os.path.isdir(folder):
        raise ValueError("Choose an existing destination folder.")
    if os.path.exists(destination):
        raise ValueError("The script already exists. Choose a new filename/version.")
    if not os.path.isabs(render_pattern) or os.path.splitext(render_pattern)[1].lower() != ".exr":
        raise ValueError("Use an absolute EXR render path, for example D:/project/render/precomp.####.exr.")
    render_pattern = render_pattern.replace("\\", "/")
    if not 0 <= active < len(outputs):
        raise ValueError("Choose an active Output.")
    validate_original_mode(nodes, outputs[active]["node"], original_mode, reconnect)
    if nuke.Undo.disabled():
        raise RuntimeError("Enable Nuke Undo before creating a Precomp so failed operations can be rolled back.")

    previous_selection = [n.name() for n in root_nodes() if n.isSelected()]
    names = [node.name() for node in copy_nodes]
    wires = {node.name(): [node.input(i) for i in range(node.inputs())] for node in nodes}
    upstream = [row["node"].input(row["port"]) for row in inputs]
    outgoing = []
    active_source = outputs[active]["node"]
    if reconnect:
        for node in root_nodes():
            if node not in nodes:
                for index in range(node.inputs()):
                    if node.input(index) == active_source:
                        outgoing.append((node, index, active_source))
    group = None
    result = None
    created_file = False
    workdir = tempfile.mkdtemp(prefix="selective_precomp_")
    undo = nuke.Undo()
    undo.begin("Create Selective Precomp")
    try:
        copy_path = os.path.join(workdir, "selected.nk")
        select_only(copy_nodes)
        nuke.nodeCopy(copy_path)
        group = nuke.nodes.Group(name="SelectivePrecomp_Work")
        with group:
            nuke.nodePaste(copy_path)
            children = list(group.nodes())
            copies = {name: next((n for n in children if n.name() == name), None) for name in names}
            if any(value is None for value in copies.values()):
                raise RuntimeError("Could not map all copied nodes.")
            restore_layout(layout_nodes(group.nodes()), source_layout)
            # Restore connections explicitly; no automatic Input nodes are created.
            for original in nodes:
                copied = copies[original.name()]
                old = wires[original.name()]
                for index in range(max(copied.inputs(), len(old))):
                    source = old[index] if index < len(old) else None
                    target = copies[source.name()] if source in nodes else None
                    attach(copied, index, target)
            input_row = []
            for index, row in enumerate(inputs):
                target = copies[row["node"].name()]
                inp = nuke.nodes.Input(name="IN_" + re.sub(r"[^A-Za-z0-9_]", "_", row["label"]))
                inp["number"].setValue(index)
                inp["label"].setValue(row["label"])
                place_in_row(inp, source_layout[row["node"].name()]["x"], input_y, input_row)
                attach(target, row["port"], inp)
            writes = []
            write_row = []
            for index, row in enumerate(outputs):
                source = copies[row["node"].name()]
                write = nuke.nodes.Write(name="SP_Write_{:02d}".format(index + 1))
                write["file"].setValue(render_path_for(render_pattern, index, len(outputs) > 1))
                write["file_type"].setValue("exr")
                write["channels"].setValue("all")
                write["label"].setValue(row["label"])
                place_in_row(write, source_layout[row["node"].name()]["x"], write_y, write_row)
                attach(write, 0, source)
                writes.append(write)
            output = nuke.nodes.Output(name="SP_Output")
            attach(output, 0, writes[active])
            output.setXYpos(writes[active].xpos(), writes[active].ypos() + 100)
            for child in group.nodes():
                child.setSelected(False)
            # Some node creation callbacks can also affect placement.
            restore_layout(layout_nodes(group.nodes()), source_layout)
            verify_layout(layout_nodes(group.nodes()), source_layout)
            stage = os.path.join(workdir, "export" + script_extension())
            # Same exporter used by Foundry's precomp_selected implementation.
            nuke.tcl("export_as_precomp", stage)
        if not os.path.isfile(stage) or os.path.getsize(stage) == 0:
            raise RuntimeError("Nuke did not produce a Precomp script.")
        write_names = [w.name() for w in writes]
        # Exclusive creation prevents accidental overwrites, including a filename race.
        with open(destination, "xb") as dest:
            created_file = True
            with open(stage, "rb") as src:
                shutil.copyfileobj(src, dest)
        select_only([])
        result = nuke.nodes.Precomp(name="SelectivePrecomp")
        result["file"].setValue(destination)
        if result.knob("reload_script") is not None:
            result["reload_script"].execute()
        configure_outputs(result, write_names, [r["label"] for r in outputs], active)
        for index, source in enumerate(upstream):
            attach(result, index, source)
        if not result.output():
            raise RuntimeError("The exported Precomp has no Output.")
        loaded_inputs = [n for n in result.nodes() if n.Class() == "Input"]
        if len(loaded_inputs) != len(inputs):
            raise RuntimeError("Input count changed during export/reload.")
        verify_layout(layout_nodes(result.nodes()), source_layout)
        result.setXYpos(
            int(sum(n.xpos() for n in nodes) / len(nodes)) + 220,
            max(n.ypos() for n in nodes) + 180)
        for node, index, source in outgoing:
            attach(node, index, result)
        result["label"].setValue("Selective Precomp")
        # Delete the temporary group before touching the originals.
        nuke.delete(group)
        group = None
        arrange_originals(nodes, original_mode, result)
        select_only([result])
    except BaseException:
        try:
            # Restores originals even if a deletion callback fails halfway through.
            undo.cancel()
            select_only([node for node in root_nodes() if node.name() in previous_selection])
        finally:
            if created_file and os.path.isfile(destination):
                os.remove(destination)
        raise
    else:
        undo.end()
    finally:
        shutil.rmtree(workdir, ignore_errors=True)
    return result


class SelectivePrecompDialog(QtWidgets.QDialog):
    def __init__(self, nodes):
        super(SelectivePrecompDialog, self).__init__()
        self.nodes = list(nodes)
        self.layout_backdrops = [node for node in nuke.selectedNodes()
                                 if node.Class() == "BackdropNode" and node in root_nodes()]
        self.inputs = []
        self.outputs = []
        self.setWindowTitle(TITLE)
        self.resize(760, 650)
        layout = QtWidgets.QVBoxLayout(self)
        self.info = QtWidgets.QLabel(
            "{} nodes captured. Select target nodes in the Node Graph, then click Add.\n"
            "The captured Precomp range stays fixed while you change selections.".format(len(nodes)))
        self.info.setText(self.info.text() + "\nSource positions are preserved. Selected Backdrops are copied too.")
        self.info.setWordWrap(True)
        layout.addWidget(self.info)
        self.in_group, self.in_tree = self.make_list(layout, "Inputs", ["#", "Target", "Port", "Name"])
        self.buttons(layout, [
            ("Add selected Input", self.add_inputs),
            ("Remove Input", lambda: self.remove_row(True)),
            ("Up", lambda: self.move_row(True, -1)),
            ("Down", lambda: self.move_row(True, 1)),
        ])
        self.out_group, self.out_tree = self.make_list(layout, "Outputs", ["#", "Source", "Name"])
        self.buttons(layout, [
            ("Add selected Output", self.add_outputs),
            ("Remove Output", lambda: self.remove_row(False)),
            ("Up", lambda: self.move_row(False, -1)),
            ("Down", lambda: self.move_row(False, 1)),
        ])
        layout.addWidget(QtWidgets.QLabel("Select an Output row to make it the default active output."))
        form = QtWidgets.QFormLayout()
        layout.addLayout(form)
        self.script_path = QtWidgets.QLineEdit()
        path_row = QtWidgets.QHBoxLayout()
        path_row.addWidget(self.script_path)
        browse = QtWidgets.QPushButton("Browse")
        browse.clicked.connect(self.browse)
        path_row.addWidget(browse)
        form.addRow("Precomp script", path_row)
        self.render_path = QtWidgets.QLineEdit()
        render_row = QtWidgets.QHBoxLayout()
        render_row.addWidget(self.render_path)
        render_browse = QtWidgets.QPushButton("Browse")
        render_browse.clicked.connect(self.browse_render_folder)
        render_row.addWidget(render_browse)
        form.addRow("EXR render path", render_row)
        self.original_mode = QtWidgets.QComboBox()
        for label, value in ORIGINAL_MODES:
            self.original_mode.addItem(label, value)
        form.addRow("Original nodes", self.original_mode)
        self.reconnect = QtWidgets.QCheckBox("Reconnect downstream nodes of the active Output")
        self.reconnect.setChecked(True)
        layout.addWidget(self.reconnect)
        self.original_hint = QtWidgets.QLabel()
        self.original_hint.setWordWrap(True)
        layout.addWidget(self.original_hint)
        self.original_mode.currentIndexChanged.connect(self.update_original_mode)
        self.update_original_mode()
        self.buttons(layout, [("Create Precomp", self.create_precomp), ("Close", self.close)])
        # Existing external connections are registered visibly and can be removed.
        for node in nodes:
            for port in range(node.inputs()):
                source = node.input(port)
                if source is not None and source not in nodes:
                    self.inputs.append({"node": node, "port": port,
                                        "label": "{}_{}".format(node.name(), port)})
        consumers = {n.input(i) for n in nodes for i in range(n.inputs())}
        ends = [n for n in nodes if n not in consumers]
        if len(ends) == 1:
            self.outputs.append({"node": ends[0], "label": ends[0].name()})
        self.refresh()
        main_path = nuke.root()["name"].value()
        base = os.path.dirname(main_path) if main_path and main_path != "Root" else ""
        if base and os.path.isabs(base):
            self.script_path.setText(os.path.join(base, "selective_precomp_v01" + script_extension()).replace("\\", "/"))
            self.render_path.setText(os.path.join(base, "selective_precomp_v01.####.exr").replace("\\", "/"))

    @staticmethod
    def make_list(layout, title, columns):
        box = QtWidgets.QGroupBox(title)
        inner = QtWidgets.QVBoxLayout(box)
        tree = QtWidgets.QTreeWidget()
        tree.setHeaderLabels(columns)
        tree.setRootIsDecorated(False)
        tree.setSelectionMode(QtWidgets.QAbstractItemView.SingleSelection)
        inner.addWidget(tree)
        layout.addWidget(box)
        return box, tree

    @staticmethod
    def buttons(layout, specs):
        row = QtWidgets.QHBoxLayout()
        for title, callback in specs:
            button = QtWidgets.QPushButton(title)
            button.clicked.connect(callback)
            row.addWidget(button)
        layout.addLayout(row)

    def message(self, text):
        QtWidgets.QMessageBox.information(self, TITLE, text)

    def selected_targets(self):
        selected = [node for node in nuke.selectedNodes()
                    if node.Class() not in ("Viewer", "BackdropNode")]
        valid = [node for node in selected if node in self.nodes]
        if not valid:
            raise ValueError("Select nodes from the captured range in the Node Graph first.")
        if len(valid) != len(selected):
            raise ValueError("Select only nodes in the captured range.")
        return sorted(valid, key=lambda n: (n.ypos(), n.xpos(), n.name()))

    def refresh(self, in_index=0, out_index=0):
        self.in_tree.clear()
        for index, row in enumerate(self.inputs):
            self.in_tree.addTopLevelItem(QtWidgets.QTreeWidgetItem([
                str(index + 1), row["node"].name(),
                port_label(row["node"], row["port"]), row["label"]]))
        self.out_tree.clear()
        for index, row in enumerate(self.outputs):
            self.out_tree.addTopLevelItem(QtWidgets.QTreeWidgetItem([
                str(index + 1), row["node"].name(), row["label"]]))
        self.in_group.setTitle("Inputs ({})".format(len(self.inputs)))
        self.out_group.setTitle("Outputs ({})".format(len(self.outputs)))
        for tree, index in ((self.in_tree, in_index), (self.out_tree, out_index)):
            if tree.topLevelItemCount():
                tree.setCurrentItem(tree.topLevelItem(max(0, min(index, tree.topLevelItemCount() - 1))))

    def add_inputs(self):
        try:
            targets = self.selected_targets()
            out_index = max(0, self.out_tree.indexOfTopLevelItem(self.out_tree.currentItem()))
            for node in targets:
                count = node.maxInputs()
                if count <= 0:
                    raise ValueError("{} has no input ports.".format(node.name()))
                if count > 1:
                    port, ok = QtWidgets.QInputDialog.getInt(
                        self, "Input port", "{}: port index (Merge2: B=0, A=1, mask=2)".format(node.name()),
                        0, 0, count - 1)
                    if not ok:
                        continue
                else:
                    port = 0
                if node.input(port) in self.nodes:
                    raise ValueError("That port already has an internal connection. Choose a free or external input.")
                if any(r["node"] == node and r["port"] == port for r in self.inputs):
                    continue
                label, ok = QtWidgets.QInputDialog.getText(
                    self, "Input name", "Name", QtWidgets.QLineEdit.Normal,
                    "{}_{}".format(node.name(), port))
                if ok and label.strip():
                    self.inputs.append({"node": node, "port": port, "label": label.strip()})
                    self.refresh(len(self.inputs) - 1, out_index)
        except Exception as exc:
            self.message(str(exc))

    def add_outputs(self):
        try:
            for node in self.selected_targets():
                if any(r["node"] == node for r in self.outputs):
                    continue
                label, ok = QtWidgets.QInputDialog.getText(
                    self, "Output name", "Name", QtWidgets.QLineEdit.Normal, node.name())
                if ok and label.strip():
                    self.outputs.append({"node": node, "label": label.strip()})
                    self.refresh(out_index=len(self.outputs) - 1)
        except Exception as exc:
            self.message(str(exc))

    def remove_row(self, is_input):
        tree = self.in_tree if is_input else self.out_tree
        rows = self.inputs if is_input else self.outputs
        index = tree.indexOfTopLevelItem(tree.currentItem())
        if index < 0:
            return
        in_index = self.in_tree.indexOfTopLevelItem(self.in_tree.currentItem())
        out_index = self.out_tree.indexOfTopLevelItem(self.out_tree.currentItem())
        rows.pop(index)
        self.refresh(in_index, out_index)

    def move_row(self, is_input, delta):
        tree = self.in_tree if is_input else self.out_tree
        rows = self.inputs if is_input else self.outputs
        index = tree.indexOfTopLevelItem(tree.currentItem())
        new = index + delta
        if index < 0 or not 0 <= new < len(rows):
            return
        other = self.out_tree if is_input else self.in_tree
        other_index = other.indexOfTopLevelItem(other.currentItem())
        rows[index], rows[new] = rows[new], rows[index]
        self.refresh(new, other_index) if is_input else self.refresh(other_index, new)

    def browse(self):
        path, _ = QtWidgets.QFileDialog.getSaveFileName(
            self, "New Precomp script", self.script_path.text(),
            "Nuke script (*{})".format(script_extension()))
        if path:
            if not os.path.splitext(path)[1]:
                path += script_extension()
            self.script_path.setText(path)
            if not self.render_path.text().strip():
                self.render_path.setText(os.path.splitext(path)[0] + ".####.exr")

    def browse_render_folder(self):
        current = self.render_path.text().strip()
        initial = current if os.path.isdir(current) else os.path.dirname(current)
        if not initial or not os.path.isdir(initial):
            initial = os.path.dirname(self.script_path.text().strip())
        folder = QtWidgets.QFileDialog.getExistingDirectory(self, "EXR output folder", initial)
        if folder:
            self.render_path.setText(render_path_in_folder(
                folder, current, self.script_path.text().strip()))

    def update_original_mode(self, *unused):
        deleting = self.original_mode.currentData() == "delete"
        if deleting:
            self._previous_reconnect = self.reconnect.isChecked()
            self.reconnect.setChecked(True)
        elif not self.reconnect.isEnabled():
            self.reconnect.setChecked(getattr(self, "_previous_reconnect", True))
        self.reconnect.setEnabled(not deleting)
        hints = {
            "backdrop": "Originals stay inside a Backdrop. The Precomp is placed below it.",
            "delete": "Originals are deleted after export and reconnection. Other branches must not still use them.",
            "keep": "Originals stay in place. Other output branches keep their original connections.",
        }
        self.original_hint.setText(hints[self.original_mode.currentData()])

    def create_precomp(self):
        try:
            active = self.out_tree.indexOfTopLevelItem(self.out_tree.currentItem())
            with nuke.root():
                result = build_precomp(
                    self.nodes, self.inputs, self.outputs, active,
                    self.script_path.text().strip(), self.render_path.text().strip(),
                    self.reconnect.isChecked(), self.original_mode.currentData(), self.layout_backdrops)
            result.showControlPanel()
            treatment = {"backdrop": "Original nodes were organized in a Backdrop.",
                         "delete": "Original nodes were deleted.", "keep": "Original nodes were kept."}
            self.message("Created {}.\n{}\nUse the Selective Precomp tab to change the active output.".format(
                result.name(), treatment[self.original_mode.currentData()]))
            self.close()
        except Exception as exc:
            nuke.tprint(traceback.format_exc())
            self.message(str(exc))


def show():
    global _WINDOW
    selected = list(nuke.selectedNodes())
    nodes = [n for n in selected if n.Class() not in ("Viewer", "BackdropNode")]
    if not nodes:
        nuke.message("Select the nodes to include in the Precomp first.")
        return
    if any(n not in root_nodes() for n in nodes):
        nuke.message("Open the top-level Node Graph before running Selective Precomp.")
        return
    try:
        # Validate structural scope before opening; outputs are added in the UI.
        auto_inputs = [{"node": n, "port": i, "label": n.name()}
                       for n in nodes for i in range(n.inputs())
                       if n.input(i) is not None and n.input(i) not in nodes]
        validate(nodes, auto_inputs, [{"node": nodes[-1], "label": nodes[-1].name()}])
    except Exception as exc:
        nuke.message(str(exc))
        return
    if _WINDOW is not None:
        try:
            _WINDOW.close()
        except Exception:
            pass
    _WINDOW = SelectivePrecompDialog(nodes)
    _WINDOW.show()
    _WINDOW.raise_()
    _WINDOW.activateWindow()


# Run directly from Nuke Script Editor.
show()


