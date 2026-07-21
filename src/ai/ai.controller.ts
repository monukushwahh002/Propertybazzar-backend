import { Controller, Post, Body, HttpCode } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { AiService } from "./ai.service";
import { AiraChatDto } from "./dto/aira-chat.dto";

@ApiTags("Aira AI")
@Controller("ai")
export class AiController {
  constructor(private aiService: AiService) {}

  @Post("aira-chat")
  @HttpCode(200)
  chat(@Body() data: AiraChatDto) {
    return this.aiService.chat(data);
  }
}
