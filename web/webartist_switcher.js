import { app } from "../../scripts/app.js";
import { api } from "../../scripts/api.js";

const NODE_NAME = "LarianYanaArtistSwitcher";
const LIST_URL = "/larian-yana/artist-switcher/list";

const NODE_MIN_WIDTH = 1000;
const NODE_HEIGHT = 500;

const link = document.createElement("link");
link.rel = "stylesheet";
link.href = new URL("./style.css", import.meta.url).href;
document.head.append(link);

const MARKUP = `
<div class="larian-yana_Artist-Switcher">
    <div class="preview-box">
      <img id="preview" alt="" />
    </div>
    <div id="menu">
        <section class="settings">
            <input type="text" value="" name="prefix" placeholder="Prefix. Example: @" />
            <input type="text" value="" name="postfix" placeholder="Postfix. Example: ," />
        </section>
    </div>
</div>

<template id="tag-template">
    <article class="tag">
        <span></span>
        <div class="toggle">
            <input type="checkbox" class="checkbox" id="" />
            <label class="switch" for="">
                <span class="slider"></span>
            </label>
        </div>
    </article>
</template>`;

const instances = new Set();

const originalRefresh = app.refreshComboInNodes;
if (typeof originalRefresh === "function") {
  app.refreshComboInNodes = async function (...args) {
    const result = await originalRefresh.apply(this, args);
    for (const instance of instances) instance.reload();
    return result;
  };
}

function slug(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
}

function enforceSize(node) {
  const width = Math.max(node.size?.[0] ?? 0, NODE_MIN_WIDTH);
  if (!node.size || node.size[0] !== width || node.size[1] !== NODE_HEIGHT) {
    node.setSize([width, NODE_HEIGHT]);
  }
}

function setup(node) {
  const wrapper = document.createElement("div");
  wrapper.innerHTML = MARKUP;

  const root = wrapper.querySelector(".larian-yana_Artist-Switcher");
  const preview = root.querySelector("#preview");
  const menu = root.querySelector("#menu");
  const template = wrapper.querySelector("#tag-template");
  const prefixInput = menu.querySelector('input[name="prefix"]');
  const postfixInput = menu.querySelector('input[name="postfix"]');
  const previewBox = root.querySelector(".preview-box");

  let state = { prefix: "", postfix: "", tag: "", image: "" };
  let raw = "";
  let checkboxes = [];
  let loaded = false;

  const save = () => {
    raw = JSON.stringify(state);
  };

  const applyState = () => {
    if (prefixInput.value !== state.prefix) prefixInput.value = state.prefix;
    if (postfixInput.value !== state.postfix) postfixInput.value = state.postfix;

    let found = null;
    for (const cb of checkboxes) {
      const on = !!state.image && cb.dataset.image === state.image;
      cb.checked = on;
      if (on) found = cb;
    }

    if (loaded && state.image && !found) {
      state.tag = "";
      state.image = "";
      save();
    }

    if (found) preview.setAttribute("src", state.image);
    else preview.removeAttribute("src");
    previewBox.classList.toggle("has-image", !!found);
  };

  const widget = node.addDOMWidget("data", "artist-switcher", wrapper, {
    getValue: () => raw,
    setValue: (v) => {
      raw = typeof v === "string" ? v : "";
      let parsed = {};
      try {
        parsed = JSON.parse(raw || "{}");
      } catch {
        parsed = {};
      }

      state = {
        prefix: parsed.prefix ?? "",
        postfix: parsed.postfix ?? "",
        tag: parsed.tag ?? "",
        image: parsed.image ?? "",
      };

      applyState();
    },

    getMinHeight: () => 100,
  });

  widget.serializeValue = () => raw;

  prefixInput.addEventListener("input", () => {
    state.prefix = prefixInput.value;
    save();
  });

  postfixInput.addEventListener("input", () => {
    state.postfix = postfixInput.value;
    save();
  });

  const build = (sections) => {
    menu.querySelectorAll(".title, .tag").forEach((el) => el.remove());
    checkboxes = [];

    sections.forEach((section, si) => {
      if (section.title) {
        const title = document.createElement("div");
        title.className = "title";
        title.textContent = section.title;
        menu.append(title);
      }

      section.tags.forEach((tag, ti) => {
        const el = template.content.firstElementChild.cloneNode(true);
        const id = `larian-yana-${node.id}-${si}-${ti}-${slug(tag.name)}`;

        el.querySelector("span").textContent = tag.name;

        const cb = el.querySelector(".checkbox");
        cb.id = id;
        el.querySelector(".switch").setAttribute("for", id);

        cb.dataset.tag = tag.name;
        cb.dataset.image = tag.image;

        cb.addEventListener("change", () => {
          if (cb.checked) {
            for (const other of checkboxes) {
              if (other !== cb) other.checked = false;
            }
            state.tag = tag.name;
            state.image = tag.image;
          } else {
            state.tag = "";
            state.image = "";
          }

          save();
          applyState();
        });

        checkboxes.push(cb);
        menu.append(el);
      });
    });

    loaded = true;
    applyState();
  };

  const instance = {
    reload: async () => {
      try {
        const res = await api.fetchApi(LIST_URL);
        const data = await res.json();
        build(data.sections || []);
      } catch (e) {
        console.error("[ArtistSwitcher] failed to load tag list:", e);
      }
    },
  };

  instances.add(instance);

  const onRemoved = node.onRemoved;
  node.onRemoved = function () {
    instances.delete(instance);
    onRemoved?.apply(this, arguments);
  };

  instance.reload();
}

app.registerExtension({
  name: "larian-yana.ArtistSwitcher",
  async beforeRegisterNodeDef(nodeType, nodeData) {
    if (nodeData.name !== NODE_NAME) return;

    if (nodeData.input?.required?.data) delete nodeData.input.required.data;

    nodeType.prototype.computeSize = function (out) {
      const size = out || [0, 0];
      size[0] = NODE_MIN_WIDTH;
      size[1] = NODE_HEIGHT;
      return size;
    };

    const onResize = nodeType.prototype.onResize;
    nodeType.prototype.onResize = function (size) {
      if (size) {
        size[0] = Math.max(size[0], NODE_MIN_WIDTH);
        size[1] = NODE_HEIGHT;
      }
      return onResize?.apply(this, arguments);
    };

    const onConfigure = nodeType.prototype.onConfigure;
    nodeType.prototype.onConfigure = function () {
      const result = onConfigure?.apply(this, arguments);
      enforceSize(this);
      return result;
    };

    const onNodeCreated = nodeType.prototype.onNodeCreated;
    nodeType.prototype.onNodeCreated = function () {
      onNodeCreated?.apply(this, arguments);
      try {
        setup(this);
      } catch (e) {
        console.error("[ArtistSwitcher] node setup failed:", e);
      }
      enforceSize(this);
    };
  },
});
