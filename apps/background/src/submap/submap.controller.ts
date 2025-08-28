import {
  Body,
  Controller,
  Get,
  Inject,
  Param,
  Post,
  Query,
} from "@nestjs/common";
import Valkey from "iovalkey";
import { ValkeyService } from "src/valkey/valkey.service";

@Controller("submap")
export class SubmapController {
  constructor(private readonly valkeyService: ValkeyService) {}

  @Get("all")
  async getAllSubMap() {
    try {
      this.valkeyService.pub(
        "request_current_map",
        JSON.stringify({
          data: "",
          type: "request_current_map",
        })
      );
      return "ok";
    } catch (e) {
      return e;
    }
  }

  @Get("savex")
  async saveMap() {
    try {
      this.valkeyService.pub(
        "save_route_map",
        JSON.stringify({
          data: "",
          type: "save_route_map",
        })
      );
    } catch (e) {}
  }

  @Post("save")
  async setSave(@Body() lmap: any) {
    const parseMap = lmap;
    console.log("===========save==================");

    console.log(lmap.route_map.graph.nodes);
    console.log("===point===point===point===point===point===point");
    console.log(lmap.route_map.graph.edges);
    console.log("=====================================");
    // console.log(JSON.parse(parseMap.route_map.graph.nodes));
    // console.log(parseMap.route_map.graph.point);
    try {
      this.valkeyService;
      this.valkeyService.pub(
        "route_map_event",
        JSON.stringify({
          data: {
            parseMap,
          },
          type: "route_map_event",
        })
      );
      return "ok";
    } catch (e) {
      return e;
    }
  }

  @Get("open")
  async open() {
    console.log("open");

    try {
      this.valkeyService.pub(
        "open_route_map",
        JSON.stringify({
          data: "",
          type: "open_route_map",
        })
      );
      return "ok";
    } catch (e) {
      return e;
    }
  }

  @Get("mtsave")
  async mtsave() {
    console.log("mtsave");
    try {
      this.valkeyService.pub(
        "save_route_map",
        JSON.stringify({
          data: "",
          type: "save_route_map",
        })
      );
      return "ok";
    } catch (e) {
      return e;
    }
  }

  @Get("new")
  async mtnew() {
    console.log("new");
    try {
      this.valkeyService.pub(
        "new_route_map",
        JSON.stringify({
          data: "",
          type: "new_route_map",
        })
      );
      return "ok";
    } catch (e) {
      return e;
    }
  }

  @Get("init")
  async setInit() {
    try {
      this.valkeyService.pub(
        "request_route_map",
        JSON.stringify({
          data: "",
          type: "request_route_map",
        })
      );

      this.valkeyService.pub(
        "request_current_map",
        JSON.stringify({
          data: "",
          type: "request_current_map",
        })
      );
      return "ok";
    } catch (e) {
      return e;
    }
  }

  @Get("navi")
  async navigationAction(@Query("action") action: string) {
    console.log(action);

    try {
      if (action) {
        this.valkeyService.pub(
          action,
          JSON.stringify({
            data: "",
            type: action,
          })
        );
      } else {
        throw "action is not existed";
      }
    } catch (e) {
      return e;
    }
  }

  @Get("navi_move")
  async moveFromNode(@Query("o") info: string) {
    console.log(
      JSON.stringify({
        data: {
          info,
        },
        type: "start_navigation",
      })
    );
    try {
      this.valkeyService.pub(
        "start_navigation",
        JSON.stringify({
          data: {
            info,
          },
          type: "start_navigation",
        })
      );
    } catch (e) {
      return e;
    }
  }

  @Get("navi_move_position")
  async moveFromPosition(@Query("o") info: string) {
    try {
      console.log(info);
      this.valkeyService.pub(
        "start_navigation",
        JSON.stringify({
          data: {
            info,
          },
          type: "start_navigation",
        })
      );
    } catch (e) {
      return e;
    }
  }
}
